import { notFound } from "next/navigation"
import { Backoffice } from "@/components/Backoffice"
import { isLocale } from "@/lib/locale"

export const metadata = { title: "Studio backoffice | Round Table Games", robots: { index: false, follow: false } }
export default async function Page({params}: {params: Promise<{locale:string}>}) {
  const {locale} = await params
  if (!isLocale(locale)) notFound()
  return <Backoffice lang={locale} />
}
