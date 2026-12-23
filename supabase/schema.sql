-- Run once in the Supabase SQL editor.
begin;

create table public.listings (
  id uuid primary key default gen_random_uuid(),
  title text not null
    check (char_length(title) <= 100 and btrim(title) <> ''),
  description text not null
    check (char_length(description) <= 2000 and btrim(description) <> ''),
  price numeric(10, 2) not null check (price >= 0),
  -- The same list as lib/categories.ts.
  category text not null check (category in (
    'vehicles', 'property-rentals', 'apparel', 'classifieds', 'electronics',
    'entertainment', 'family', 'free-stuff', 'garden-outdoor', 'hobbies',
    'home-goods', 'home-improvement', 'home-sales', 'musical-instruments',
    'office-supplies', 'pet-supplies', 'sporting-goods', 'toys-games',
    'buy-and-sell-groups'
  )),
  seller_email text not null check (
    char_length(seller_email) <= 254
    and seller_email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'
  ),
  location text not null default 'Palo Alto, CA'
    check (char_length(location) <= 100 and btrim(location) <> ''),
  image_path text not null check (image_path ~ '^[0-9a-f-]{36}\.jpg$'),
  created_at timestamptz not null default now(),
  -- What keyword search looks through.
  search_text text generated always as (title || ' ' || description) stored
);

create index listings_created_at_idx on public.listings (created_at desc);
create index listings_category_idx on public.listings (category, created_at desc);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  buyer_email text not null check (
    char_length(buyer_email) <= 254
    and buyer_email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'
  ),
  seller_email text not null,
  message text not null
    check (char_length(message) <= 1000 and btrim(message) <> ''),
  created_at timestamptz not null default now()
);

create index messages_listing_id_idx on public.messages (listing_id);

-- The seller's address comes from the listing, so a buyer can't fake it.
create function public.set_message_seller() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  select l.seller_email into new.seller_email
  from public.listings l where l.id = new.listing_id;
  return new;
end;
$$;

create trigger set_message_seller before insert on public.messages
  for each row execute function public.set_message_seller();

-- There is no login, so every visitor uses the public "anon" key.
-- They can read and add listings, and add messages. They can't read messages,
-- and they can't change or delete anything.
alter table public.listings enable row level security;
alter table public.messages enable row level security;

revoke all on public.listings, public.messages from anon, authenticated;
grant select on public.listings to anon, authenticated;
grant insert (title, description, price, category, seller_email, location, image_path)
  on public.listings to anon, authenticated;
grant insert (listing_id, buyer_email, message)
  on public.messages to anon, authenticated;

create policy "Anyone can view listings"
  on public.listings for select to anon, authenticated using (true);
create policy "Anyone can create listings"
  on public.listings for insert to anon, authenticated with check (true);
create policy "Anyone can message a seller"
  on public.messages for insert to anon, authenticated with check (true);

-- Photos: the bucket is public, so photo links work for everyone. Visitors can
-- add photos but can't list, replace or delete them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('listing-images', 'listing-images', true, 5242880, '{image/jpeg}');

create policy "Anyone can add a listing photo"
  on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'listing-images');

commit;
