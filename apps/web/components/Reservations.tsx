"use client"
import { useEffect, useState, useRef } from "react"
import Link from "next/link"
import type { Session } from "@supabase/supabase-js"
import { studioAuth as auth } from "@/lib/studio-auth"
import { messages, type Locale } from "@/lib/locale"
import { shippingStarts, tangmoShipping } from "@/lib/tangmo-price"
import type { PreorderModel } from "../../api/src/modules/preorders/models/preorder"
const api = process.env.NEXT_PUBLIC_API_URL
export function Reservations({
  lang,
  slug,
  tibm = false,
  remainingCopies,
  priceThb,
  titles = {}
}: {
  lang: Locale
  slug?: string
  tibm?: boolean
  remainingCopies?: number
  priceThb?: number | null
  titles?: Record<string, string>
}) {
  const t = messages[lang],
    [session, setSession] = useState<Session | null>(null),
    [ready, setReady] = useState(false)
  const [orders, setOrders] = useState<PreorderModel.Response[] | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [done, setDone] = useState(""),
    [retry, setRetry] = useState(0)
  const sending = useRef(false)
  const [quantity, setQuantity] = useState("1")
  const [method, setMethod] = useState<"" | "pickup" | "delivery">("")
  const [pickupDate, setPickupDate] = useState("")
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [receiptValid, setReceiptValid] = useState(false)
  const [consent, setConsent] = useState(false)
  const [ownerId, setOwnerId] = useState("")
  useEffect(() => {
    setName("")
    setPhone("")
    setReceiptValid(false)
    setAddress("")
    setMethod("")
    setPickupDate("")
    setQuantity("1")
    setConsent(false)
    setDone("")
  }, [session?.user.id, slug])
  const maxCopies = Math.min(10, remainingCopies ?? 10)
  const complete = Boolean(name.trim()) && /^[0-9+\-\s()]{8,20}$/.test(phone.trim()) &&
    Number(quantity) >= 1 && Number(quantity) <= maxCopies &&
    ((method === "delivery" && receiptValid && address.trim().length >= 5) ||
     (method === "pickup" && ["2026-12-12", "2026-12-13"].includes(pickupDate)))
  const thai = lang === "th"
  const deliveryLabel = thai ? "จัดส่ง" : "Delivery"
  const pickupLabel = thai ? "รับที่งาน TIBM" : "Pick up at TIBM"
  const pickupLabelFor = (day: string) => new Intl.DateTimeFormat(lang, { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(day + "T12:00:00Z"))
  const [shipping, setShipping] = useState(() => tangmoShipping(Date.now()))
  useEffect(() => {
    if (!tibm) return
    let timer: ReturnType<typeof setTimeout>
    function updateShipping() {
      const now = Date.now()
      setShipping(tangmoShipping(now))
      clearTimeout(timer)
      if (now < shippingStarts) timer = setTimeout(updateShipping, Math.min(shippingStarts - now, 86400000))
    }
    updateShipping()
    window.addEventListener("focus", updateShipping)
    return () => { clearTimeout(timer); window.removeEventListener("focus", updateShipping) }
  }, [tibm])
  useEffect(() => {
    const sub = auth()?.auth.onAuthStateChange((_event, s) => {
      setSession(s)
      setReady(true)
    })
    if (!sub) setReady(true)
    return () => sub?.data.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    if (!session || slug) return
    const controller = new AbortController()
    fetch(api + "/users/me", {
      headers: { Authorization: "Bearer " + session.access_token },
      signal: controller.signal, cache: "no-store"
    }).then(async r => {
      if (!r.ok) return
      const me = await r.json()
      if (!controller.signal.aborted) setOwnerId(me.studioOwner ? me.id : "")
    }).catch(() => {})
    setOrders(null)
    setError("")
    fetch(api + "/preorders/mine", {
      headers: { Authorization: "Bearer " + session.access_token },
      signal: controller.signal,
      cache: "no-store"
    })
      .then(async (r) => {
        if (!r.ok) throw Error(r.status === 401 ? t.authError : t.unavailable)
        return r.json()
      })
      .then((data) => {
        if (!controller.signal.aborted) setOrders(data)
      })
      .catch((e) => {
        if (!controller.signal.aborted)
          setError(e.message === t.authError ? t.authError : t.unavailable)
      })
    return () => controller.abort()
  }, [session, slug, retry, t])
  if (!ready) return <p role="status">{t.loading}</p>
  if (!auth()) return <p className="notice">{t.unavailable}</p>
  if (!session)
    return (
      <div className="panel">
        <p>{t.authInfo}</p>
        <button
          className="btn primary"
          disabled={busy}
          onClick={async () => {
            setBusy(true)
            try {
              const result = await auth()!.auth.signInWithOAuth({
                provider: "google",
                options: { redirectTo: location.origin + location.pathname }
              })
              if (result.error) throw result.error
            } catch {
              setError(t.unavailable)
              setBusy(false)
            }
          }}
        >
          {t.signin}
        </button>
        <p role="alert">{error}</p>
      </div>
    )
  const logout = (
    <button
      className="textButton"
      onClick={async () => {
        const result = await auth()!.auth.signOut()
        if (result.error) setError(t.unavailable)
        else {
          setDone("")
          setOrders(null)
          setError("")
        }
      }}
    >
      {t.signout}
    </button>
  )
  if (!slug)
    return (
      <div className="panel">
        <div className="row">
          <h2>{t.orders}</h2>
          {logout}
        </div>
        {ownerId === session.user.id && <Link className="btn" href={"/" + lang + "/backoffice"}>{thai ? "หลังบ้านสตูดิโอ" : "Studio backoffice"}</Link>}
        {error ? (
          <p role="alert">
            {error}{" "}
            <button onClick={() => setRetry(retry + 1)}>{t.retry}</button>
          </p>
        ) : orders === null ? (
          <p>{t.loading}</p>
        ) : orders.length === 0 ? (
          <p>{t.noOrders}</p>
        ) : (
          orders.map((o) => (
            <article className="order" key={o.id}>
              <strong>{titles[o.gameSlug] ?? o.gameSlug}</strong>
              {o.fulfillment && <p>{o.fulfillment === "delivery" ? deliveryLabel : pickupLabel}
                {o.pickupDate && " · " + pickupLabelFor(o.pickupDate)}</p>}
              <p>
                {t.quantity} · {o.quantity}　
                {
                  t[
                    (
                      {
                        NEW: "new",
                        CONFIRMED: "confirmedStatus",
                        PAID: "paid",
                        SHIPPED: "shipped",
                        CANCELLED: "cancelled"
                      } as const
                    )[o.status]
                  ]
                }
              </p>
              <small>
                {new Intl.DateTimeFormat(lang, {
                  dateStyle: "long",
                  timeZone: "Asia/Bangkok"
                }).format(new Date(o.createdAt))}
              </small>
            </article>
          ))
        )}
      </div>
    )
  if (done)
    return (
      <div className="panel" role="status">
        <h2>{tibm && method === "pickup" ? t.requestReceived : t.confirmed}</h2>
        {tibm && <p>{method === "pickup" ? pickupLabel + " · " + pickupLabelFor(pickupDate) : deliveryLabel} · {t.quantity} {quantity}</p>}
        <p>{done}</p>
        <Link href={"/" + lang + "/account"}>{t.orders}</Link>
      </div>
    )
  return (
    <form
      className="panel form"
      onChange={(e) => { if (tibm && e.target.getAttribute("name") !== "consent") setConsent(false) }}
      onSubmit={async (e) => {
        e.preventDefault()
        if (sending.current || (tibm && (!complete || !consent))) return
        sending.current = true
        setBusy(true)
        setError("")
        const f = new FormData(e.currentTarget)
        try {
          let paymentProof
          if (!tibm || method === "delivery") {
            const receipt = f.get("paymentProof")
            if (!(receipt instanceof File) || !receipt.size || receipt.size > 2 * 1024 * 1024 ||
                !["image/jpeg", "image/png"].includes(receipt.type)) {
              setError(t.receiptHint)
              return
            }
            const dataUrl = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader()
              reader.onload = () => resolve(String(reader.result))
              reader.onerror = () => reject(reader.error)
              reader.readAsDataURL(receipt)
            })
            paymentProof = { mimeType: receipt.type, data: dataUrl.split(",")[1] }
          }
          const r = await fetch(api + (tibm ? "/preorders/tibm" : "/preorders/with-receipt"), {
            method: "POST",
            headers: {
              Authorization: "Bearer " + session.access_token,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              gameSlug: slug,
              name: f.get("name"),
              phone: f.get("phone"),
              address: !tibm || method === "delivery" ? f.get("address") : undefined,
              fulfillment: tibm ? method : undefined,
              pickupDate: tibm && method === "pickup" ? pickupDate : undefined,
              quantity: Number(f.get("quantity")),
              notes: f.get("notes"),
              paymentProof
            })
          })
          if (!r.ok) {
            setError(
              r.status === 401
                ? t.authError
                : r.status === 429
                  ? t.limit
                  : r.status === 400 || r.status === 409 || r.status === 403
                    ? t.conflict
                    : r.status === 413 ? t.receiptHint : r.status === 422
                      ? t.failed
                      : t.unavailable
            )
            return
          }
          const data = await r.json()
          setDone(data.id)
        } catch {
          setError(t.unavailable)
        } finally {
          sending.current = false
          setBusy(false)
        }
      }}
    >
      <div className="row">
        <span>{session.user.email}</span>
        {
          <button
            type="button"
            onClick={async () => {
              if ((await auth()!.auth.signOut()).error) setError(t.unavailable)
            }}
          >
            {t.signout}
          </button>
        }
      </div>
      <label>
        {t.name}
        <input name="name" autoComplete="name" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} required />
      </label>
      <label>
        {t.phone}
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          minLength={8}
          maxLength={20}
          required
        />
      </label>
      {tibm && <fieldset className="orderChoices">
        <legend>{thai ? "วิธีรับเกม" : "How would you like to receive your game?"}</legend>
        <label><input type="radio" name="fulfillment" required value="delivery" checked={method === "delivery"} onChange={() => setMethod("delivery")} />{deliveryLabel}</label>
        <label><input type="radio" name="fulfillment" required value="pickup" checked={method === "pickup"} onChange={() => { setMethod("pickup"); setReceiptValid(false); setError("") }} />{pickupLabel}</label>
      </fieldset>}
      {tibm && method === "pickup" && <fieldset className="orderChoices">
        <legend>{thai ? "วันที่ต้องการรับเกม" : "Preferred pickup day"}</legend>
        {["2026-12-12", "2026-12-13"].map(day => <label key={day}><input type="radio" name="pickupDate" value={day} required checked={pickupDate === day} onChange={() => setPickupDate(day)} />{pickupLabelFor(day)}</label>)}
      </fieldset>}
      {(!tibm || method === "delivery") && <label>
        {t.address}
        <textarea
          name="address"
          autoComplete="street-address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          minLength={5}
          maxLength={500}
          required
        />
      </label>}
      {tibm ? <fieldset className="orderChoices quantityLine">
        <legend>{t.quantity}</legend>
        {Array.from({ length: maxCopies }, (_, index) => String(index + 1)).map(n => (
          <label key={n}><input type="radio" name="quantity" value={n} checked={quantity === n} onChange={() => setQuantity(n)} /><span>{n}</span></label>
        ))}
      </fieldset> : <label>
        {t.quantity}
        <input
          name="quantity"
          type="number"
          min={1}
          max={Math.min(10, remainingCopies ?? 10)}
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          required
        />
      </label>}
      {tibm && priceThb != null && Number(quantity) >= 1 && Number(quantity) <= Math.min(10, remainingCopies ?? 10) &&
        method && <p aria-live="polite">{lang === "th" ? "ค่าจัดส่งหากชำระวันนี้" : "Shipping if paid today"} ฿{method === "pickup" ? 0 : shipping}
          <br />{lang === "th" ? "ยอดรวมหากชำระวันนี้" : "Total if paid today"} ฿{(Number(quantity) * priceThb + (method === "pickup" ? 0 : shipping)).toLocaleString(lang)}</p>}
      <label>
        {t.notes}
        <textarea name="notes" maxLength={500} />
      </label>
      {(!tibm || method === "delivery") && <>
        {tibm && <p><a href="https://www.facebook.com/roundtablegames" target="_blank" rel="noopener noreferrer">{thai ? "สอบถามช่องทางชำระเงินจาก Round Table Games" : "Ask Round Table Games for payment instructions"}</a></p>}
        <label>
        {t.receipt}
        <input type="file" name="paymentProof" accept="image/jpeg,image/png" required aria-describedby="receipt-help"
          onChange={e => {
            const file = e.currentTarget.files?.[0]
            const valid = !!file && file.size > 0 && file.size <= 2 * 1024 * 1024 && ["image/jpeg", "image/png"].includes(file.type)
            setReceiptValid(valid)
            setError(file && !valid ? t.receiptHint : "")
          }} />
      </label>
      <small id="receipt-help">{t.receiptHint}</small></>}
      <label className="check">
        <input type="checkbox" name="consent" required checked={consent} disabled={tibm && !complete} onChange={e => setConsent(e.target.checked)} />
        {tibm && method === "pickup" ? t.reservationConsent : t.consent}
      </label>
      {tibm && !complete && <small>{thai ? "กรอกข้อมูลและเลือกวิธีรับเกมให้ครบก่อนยืนยัน" : "Complete your contact and delivery or pickup details to confirm."}</small>}
      <button className="btn primary" disabled={busy || (tibm && (!complete || !consent))}>
        {busy ? t.loading : t.submit}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  )
}
