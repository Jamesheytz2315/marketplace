import { supabase } from "@/lib/supabase"

const BUCKET = "listing-images"
const MAX_SIDE = 1600
export const PHOTO_TYPES = "image/jpeg,image/png,image/webp"
export const MAX_PHOTO_BYTES = 20 * 1024 * 1024

export function photoUrl(path: string) {
  return supabase?.storage.from(BUCKET).getPublicUrl(path).data.publicUrl ?? ""
}

/** What is wrong with a chosen file, or null. */
export function photoProblem(file: File): string | null {
  if (!PHOTO_TYPES.split(",").includes(file.type))
    return "Choose a JPG, PNG or WebP photo."
  if (file.size > MAX_PHOTO_BYTES) return "Choose a photo of 20MB or less."
  return null
}

/**
 * Redraws the photo as a JPEG no larger than MAX_SIDE. This keeps pages fast
 * and drops hidden details such as the GPS position phones store in photos.
 */
export async function preparePhoto(file: File): Promise<Blob> {
  const image = await createImageBitmap(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))
  const context = canvas.getContext("2d")
  if (!context) throw new Error("Canvas is not available")
  context.fillStyle = "#fff"
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Empty photo"))),
      "image/jpeg",
      0.85
    )
  )
}

/** Stores the photo under a random name and returns that name. */
export async function uploadPhoto(photo: Blob): Promise<string> {
  if (!supabase) throw new Error("Supabase is not configured")
  const path = `${crypto.randomUUID()}.jpg`
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, photo, { contentType: "image/jpeg" })
  if (error) throw error
  return path
}
