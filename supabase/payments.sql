-- Adds Stripe payments. Run once in the Supabase SQL editor, after schema.sql.
begin;

-- Set by the Stripe webhook once a payment succeeds. Visitors can read it but
-- can't set it, because schema.sql only lets them insert named columns.
alter table public.listings add column sold_at timestamptz;

-- One Stripe account per seller. Sellers are identified by email, in lowercase.
create table public.sellers (
  email text primary key check (email = lower(email)),
  stripe_account_id text not null unique,
  charges_enabled boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  -- Orders are kept if a listing is deleted, so the title is copied here.
  listing_id uuid references public.listings (id) on delete set null,
  title text not null,
  seller_email text not null,
  buyer_email text,
  amount numeric(10, 2) not null,
  platform_fee numeric(10, 2) not null,
  currency text not null,
  -- 'refunding' and 'refunded' are for a second buyer who paid for an item
  -- that had just been sold.
  status text not null check (status in ('paid', 'refunding', 'refunded')),
  stripe_session_id text not null unique,
  stripe_payment_intent_id text not null,
  stripe_account_id text not null,
  created_at timestamptz not null default now()
);

create index orders_listing_id_idx on public.orders (listing_id);
-- An item can only be sold once.
create unique index orders_one_sale_idx on public.orders (listing_id)
  where status = 'paid';

-- Only the server, with the secret key, can use these two tables.
alter table public.sellers enable row level security;
alter table public.orders enable row level security;
revoke all on public.sellers, public.orders from anon, authenticated;
grant select, insert, update on public.sellers, public.orders to service_role;
grant select, update on public.listings to service_role;

-- Whether a listing shows Buy Now. The API offers this as a listing column.
-- Stripe's limits for one payment are $0.50 and $999,999.99.
create function public.can_buy(listing public.listings) returns boolean
language sql stable security definer set search_path = '' as $$
  select listing.sold_at is null
    and listing.price between 0.50 and 999999.99
    and exists (
      select 1 from public.sellers s
      where s.email = lower(listing.seller_email) and s.charges_enabled
    );
$$;
grant execute on function public.can_buy(public.listings)
  to anon, authenticated, service_role;

-- Saves a paid order and marks the listing as sold, in one step. Stripe can
-- send the same event twice, so a repeat returns the first result. Locking the
-- listing means that only one of two buyers at the same moment gets the item.
create function public.record_order(
  p_listing_id uuid,
  p_buyer_email text,
  p_amount numeric,
  p_platform_fee numeric,
  p_currency text,
  p_session_id text,
  p_payment_intent_id text,
  p_account_id text
) returns text
language plpgsql security invoker set search_path = '' as $$
declare
  item public.listings;
  result text;
begin
  select * into item from public.listings where id = p_listing_id for update;
  if not found then
    raise exception 'Listing % not found', p_listing_id;
  end if;

  select status into result from public.orders
  where stripe_session_id = p_session_id;
  if found then return result; end if;

  result := case when item.sold_at is null then 'paid' else 'refunding' end;
  insert into public.orders (
    listing_id, title, seller_email, buyer_email, amount, platform_fee,
    currency, status, stripe_session_id, stripe_payment_intent_id,
    stripe_account_id
  ) values (
    item.id, item.title, item.seller_email, p_buyer_email, p_amount,
    p_platform_fee, p_currency, result, p_session_id, p_payment_intent_id,
    p_account_id
  );
  if result = 'paid' then
    update public.listings set sold_at = now() where id = item.id;
  end if;
  return result;
end;
$$;
revoke execute on function public.record_order from public, anon, authenticated;
grant execute on function public.record_order to service_role;

commit;
