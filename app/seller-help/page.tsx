import type { Metadata } from "next"
import { CreateShell } from "@/components/create-shell"

export const metadata: Metadata = { title: "Seller help" }

const TOPICS = [
  {
    title: "Write a listing that sells",
    text: "Use a bright, clear photo. Put the brand and size in the title, and mention any damage in the description.",
  },
  {
    title: "What buyers can see",
    text: "Everything on your listing is public, including your email. Location details hidden in your photo are removed before it is uploaded.",
  },
  {
    title: "Messages from buyers",
    text: "Messages are stored privately with your listing. Buyers can also use the email on your listing to write to you directly.",
  },
  {
    title: "Get paid online",
    text: "Open Get paid with Stripe and enter the email on your listings. When Stripe has your details, your listings get a Buy Now button. A listing is marked as sold when someone pays.",
  },
  {
    title: "Stay safe",
    text: "Meet in a busy public place, and don't share passwords or bank details with a buyer.",
  },
]

export default function SellerHelpPage() {
  return (
    <CreateShell current="/seller-help">
      <h1 className="text-2xl font-bold tracking-tight">Seller help</h1>
      <dl className="mt-6 max-w-prose space-y-6">
        {TOPICS.map(({ title, text }) => (
          <div key={title}>
            <dt className="font-semibold">{title}</dt>
            <dd className="mt-1 leading-relaxed">{text}</dd>
          </div>
        ))}
      </dl>
    </CreateShell>
  )
}
