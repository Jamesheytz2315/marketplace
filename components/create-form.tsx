"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react"
import { ArrowLeftIcon, ImagePlusIcon, XIcon } from "lucide-react"
import { ListingDetails } from "@/components/listing-details"
import { Logo } from "@/components/logo"
import { Button } from "@/components/ui/button"
import { errorProps, Field } from "@/components/ui/field"
import { fieldStyles, Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { CATEGORIES } from "@/lib/categories"
import {
  createListing,
  DEFAULT_LOCATION,
  formatPrice,
  isEmail,
  LIMITS,
  parsePrice,
} from "@/lib/listings"
import { rememberListing } from "@/lib/my-listings"
import {
  PHOTO_TYPES,
  photoProblem,
  preparePhoto,
  uploadPhoto,
} from "@/lib/photos"
import { NOT_CONNECTED, supabase } from "@/lib/supabase"
import { cn } from "@/lib/utils"

const FIELDS = [
  "photo",
  "title",
  "price",
  "category",
  "email",
  "location",
  "description",
] as const
type FieldName = (typeof FIELDS)[number]
type Values = Record<Exclude<FieldName, "photo">, string>
type Errors = Partial<Record<FieldName, string>>
type Photo = { blob: Blob; url: string }

function check(values: Values, photo: Photo | null): Errors {
  const errors: Errors = {}
  if (!photo) errors.photo = "Add a photo of your item."
  if (!values.title.trim()) errors.title = "Enter a title."
  if (parsePrice(values.price) === null)
    errors.price = "Enter a price in dollars, like 25 or 25.50. Use 0 for free."
  if (!values.category) errors.category = "Choose a category."
  if (!isEmail(values.email.trim()))
    errors.email = "Enter your email, like name@example.com."
  if (!values.location.trim()) errors.location = "Enter a location."
  if (!values.description.trim()) errors.description = "Describe your item."
  return errors
}

export function CreateForm({
  initialCategory,
  multiple,
}: {
  initialCategory: string
  multiple: boolean
}) {
  const router = useRouter()
  const [values, setValues] = useState<Values>({
    title: "",
    price: "",
    category: initialCategory,
    email: "",
    location: DEFAULT_LOCATION,
    description: "",
  })
  const [photo, setPhoto] = useState<Photo | null>(null)
  const [readingPhoto, setReadingPhoto] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  const [posted, setPosted] = useState<{ id: string; title: string } | null>(
    null
  )
  const fileInput = useRef<HTMLInputElement>(null)
  const latestPick = useRef(0)

  // Frees the previous preview when the photo changes or the page closes.
  useEffect(() => {
    if (photo) return () => URL.revokeObjectURL(photo.url)
  }, [photo])

  function set(name: keyof Values, value: string) {
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  async function pickPhoto(file: File | undefined) {
    if (!file || saving) return
    const pick = ++latestPick.current
    const problem = photoProblem(file)
    if (problem) {
      setErrors((current) => ({ ...current, photo: problem }))
      return
    }
    setReadingPhoto(true)
    try {
      const blob = await preparePhoto(file)
      if (pick !== latestPick.current) return
      setPhoto({ blob, url: URL.createObjectURL(blob) })
      setErrors((current) => ({ ...current, photo: undefined }))
    } catch (error) {
      console.error("Could not read the photo", error)
      if (pick === latestPick.current)
        setErrors((current) => ({
          ...current,
          photo: "That photo couldn't be opened. Try another one.",
        }))
    } finally {
      if (pick === latestPick.current) setReadingPhoto(false)
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (saving || readingPhoto) return
    const found = check(values, photo)
    setErrors(found)
    const first = FIELDS.find((name) => found[name])
    if (first) {
      document.getElementById(first)?.focus()
      return
    }
    const price = parsePrice(values.price)
    if (!photo || price === null) return

    setSaving(true)
    setFailed(false)
    try {
      const title = values.title.trim()
      const id = await createListing({
        title,
        price,
        category: values.category,
        seller_email: values.email.trim(),
        location: values.location.trim(),
        description: values.description.trim(),
        image_path: await uploadPhoto(photo.blob),
      })
      rememberListing(id)
      if (!multiple) {
        router.push(`/item/${id}`)
        return
      }
      setPosted({ id, title })
      setPhoto(null)
      setValues((current) => ({
        ...current,
        title: "",
        price: "",
        description: "",
      }))
      setSaving(false)
      window.scrollTo({ top: 0 })
    } catch (error) {
      console.error("Could not save the listing", error)
      setFailed(true)
      setSaving(false)
    }
  }

  const previewPrice = parsePrice(values.price)
  const text = (name: Exclude<keyof Values, "category" | "description">) => ({
    id: name,
    value: values[name],
    onChange: (event: ChangeEvent<HTMLInputElement>) =>
      set(name, event.target.value),
    ...errorProps(name, errors[name]),
  })

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-5 lg:px-6">
      <Logo />
      <main className="mt-4 grid items-start gap-8 lg:grid-cols-[340px_minmax(0,1fr)]">
        <form onSubmit={submit} noValidate className="space-y-4">
          <Link
            href="/create"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-strong hover:underline"
          >
            <ArrowLeftIcon aria-hidden className="size-4" />
            Choose listing type
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">
            {multiple ? "Create multiple listings" : "Item for sale"}
          </h1>

          {!supabase && (
            <p role="alert" className="text-sm text-destructive">
              {NOT_CONNECTED}
            </p>
          )}
          {posted && (
            <p role="status" className="rounded-lg bg-accent p-3 text-sm">
              <Link
                href={`/item/${posted.id}`}
                className="font-semibold text-accent-foreground underline"
              >
                {posted.title}
              </Link>{" "}
              is posted. Add your next item below.
            </p>
          )}

          <div>
            <input
              ref={fileInput}
              type="file"
              accept={PHOTO_TYPES}
              className="hidden"
              aria-hidden
              tabIndex={-1}
              onChange={(event) => {
                void pickPhoto(event.target.files?.[0])
                // Lets the same file be chosen again after it is removed.
                event.target.value = ""
              }}
            />
            <div className="relative">
              <button
                id="photo"
                type="button"
                onClick={() => fileInput.current?.click()}
                onDragOver={(event: DragEvent) => event.preventDefault()}
                onDrop={(event: DragEvent) => {
                  event.preventDefault()
                  void pickPhoto(event.dataTransfer.files[0])
                }}
                aria-label={photo ? "Change photo" : undefined}
                className={cn(
                  "grid h-40 w-full place-items-center overflow-hidden rounded-xl border border-dashed border-input bg-card outline-none hover:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  errors.photo && "border-destructive"
                )}
                {...errorProps("photo", errors.photo)}
              >
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photo.url}
                    alt=""
                    className="size-full object-cover"
                  />
                ) : (
                  <span>
                    <ImagePlusIcon
                      aria-hidden
                      className="mx-auto size-7 text-muted-foreground"
                    />
                    <span className="mt-2 block font-semibold">
                      {readingPhoto ? "Opening photo…" : "Add photo"}
                    </span>
                    <span className="mt-0.5 block text-sm text-muted-foreground">
                      or drag and drop. JPG, PNG or WebP.
                    </span>
                  </span>
                )}
              </button>
              {photo && !saving && (
                <button
                  type="button"
                  aria-label="Remove photo"
                  onClick={() => setPhoto(null)}
                  className="absolute top-2 right-2 grid size-9 place-items-center rounded-full bg-foreground/80 text-white hover:bg-foreground"
                >
                  <XIcon aria-hidden className="size-5" />
                </button>
              )}
            </div>
            {errors.photo && (
              <p id="photo-error" className="mt-1.5 text-sm text-destructive">
                {errors.photo}
              </p>
            )}
          </div>

          <Field id="title" label="Title" error={errors.title}>
            <Input maxLength={LIMITS.title} {...text("title")} />
          </Field>
          <Field id="price" label="Price (USD)" error={errors.price}>
            <Input inputMode="decimal" maxLength={16} {...text("price")} />
          </Field>
          <Field id="category" label="Category" error={errors.category}>
            <select
              id="category"
              value={values.category}
              onChange={(event) => set("category", event.target.value)}
              className={fieldStyles}
              {...errorProps("category", errors.category)}
            >
              <option value="">Choose a category</option>
              {CATEGORIES.map(({ slug, name }) => (
                <option key={slug} value={slug}>
                  {name}
                </option>
              ))}
            </select>
          </Field>
          <Field
            id="email"
            label="Email (shown on your listing)"
            error={errors.email}
          >
            <Input
              type="email"
              autoComplete="email"
              maxLength={LIMITS.email}
              {...text("email")}
            />
          </Field>
          <Field id="location" label="Location" error={errors.location}>
            <Input maxLength={LIMITS.location} {...text("location")} />
          </Field>
          <Field
            id="description"
            label="Description"
            error={errors.description}
          >
            <Textarea
              id="description"
              className="min-h-28"
              maxLength={LIMITS.description}
              value={values.description}
              onChange={(event) => set("description", event.target.value)}
              {...errorProps("description", errors.description)}
            />
          </Field>

          {failed && (
            <p role="alert" className="text-sm text-destructive">
              Your listing wasn&apos;t saved. Check your connection and try
              again.
            </p>
          )}
          <Button
            type="submit"
            disabled={saving || readingPhoto || !supabase}
            className="h-11 w-full text-base"
          >
            {saving ? "Creating listing…" : "Create listing"}
          </Button>
        </form>

        <section aria-label="Preview" className="lg:sticky lg:top-5">
          <h2 className="mb-3 font-semibold">Preview</h2>
          <div className="grid gap-6 rounded-xl bg-card p-4 xl:grid-cols-[minmax(0,1fr)_280px]">
            <div className="grid h-[60dvh] min-h-72 place-items-center overflow-hidden rounded-lg bg-muted lg:h-[calc(100dvh-12rem)]">
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photo.url}
                  alt="Your photo"
                  className="size-full min-h-0 object-contain"
                />
              ) : (
                <p className="px-6 text-center text-muted-foreground">
                  Your photo will appear here
                </p>
              )}
            </div>
            <ListingDetails
              heading="h3"
              title={values.title.trim() || "Title"}
              price={previewPrice === null ? "Price" : formatPrice(previewPrice)}
              listed="just now"
              location={values.location.trim() || "Location"}
              category={values.category}
              description={
                values.description.trim() || "Your description will appear here."
              }
              seller={values.email.trim() || "Your email"}
            />
          </div>
        </section>
      </main>
    </div>
  )
}
