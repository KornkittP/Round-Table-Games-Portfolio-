import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { CityLineSolo } from "@/components/CityLineSolo"
import { TangmoDemo } from "@/components/TangmoDemo"
import { isLocale, messages } from "@/lib/locale"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {locale} = await params
  if (!isLocale(locale)) return {}
  return {
    title: messages[locale].playground + " | Round Table Games",
    metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
    alternates: { canonical: "/" + locale + "/playground", languages: {en: "/en/playground", th: "/th/playground"} }
  }
}

export default async function Playground({params}: Props) {
  const {locale} = await params
  if (!isLocale(locale)) notFound()
  return <section className="wrap inside">
    <h1>{messages[locale].playground}<i>.</i></h1>
    <div className="actions">
      <Link className="btn" href="#city-line">City Line</Link>
      <Link className="btn" href="#tangmo-tangmo-tangmo">{locale === "th" ? "แตงโม แตงโม แตงโม" : "Tangmo Tangmo Tangmo"}</Link>
    </div>
    <CityLineSolo lang={locale}/>
    <TangmoDemo lang={locale}/>
  </section>
}
