"use client"
import { useEffect, useState } from "react"
import type { Session } from "@supabase/supabase-js"
import type { PreorderListModel } from "../../api/src/modules/preorders/models/preorder-list"
import { messages, type Locale } from "@/lib/locale"
import { studioAuth } from "@/lib/studio-auth"

type Dashboard = {
  counts: { event: string; total: number }[]
  orders: PreorderListModel.Response
}

export function Backoffice({ lang }: { lang: Locale }) {
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const t = messages[lang]
  useEffect(() => {
    const sub = studioAuth()?.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      setReady(true)
    })
    if (!sub) { setFailed(true); setReady(true) }
    return () => sub?.data.subscription.unsubscribe()
  }, [])
  return <section className="wrap inside">
    <h1>{lang === "th" ? "หลังบ้านสตูดิโอ" : "Studio backoffice"}</h1>
    {!ready ? <p role="status">{t.loading}</p> : session ?
      <OwnerDashboard key={session.user.id} session={session} lang={lang} /> :
      <button className="btn primary" onClick={async () => {
        try {
          const res = await studioAuth()?.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname } })
          setFailed(!res || Boolean(res.error))
        } catch { setFailed(true) }
      }}>{t.signin}</button>}
    {failed && <p role="alert">{t.unavailable}</p>}
  </section>
}

function OwnerDashboard({ session, lang }: { session: Session; lang: Locale }) {
  const [data, setData] = useState<Dashboard | null>(null)
  const [error, setError] = useState("")
  const [page, setPage] = useState(1)
  const [refresh, setRefresh] = useState(0)
  const th = lang === "th", t = messages[lang]
  useEffect(() => {
    const controller = new AbortController()
    setData(null)
    setError("")
    async function load() {
      const result = await fetch(process.env.NEXT_PUBLIC_API_URL + "/backoffice?page=" + page, {
        headers: { Authorization: "Bearer " + session.access_token }, signal: controller.signal, cache: "no-store"
      })
      if (!result.ok) throw Error(result.status === 403 ? "denied" : "unavailable")
      const body: Dashboard = await result.json()
      if (!controller.signal.aborted) setData(body)
    }
    load().catch(e => { if (!controller.signal.aborted) setError(e.message) })
    return () => controller.abort()
  }, [session.access_token, page, refresh])
  const names: Record<string, string> = {
    home:t.home, games:t.games, playground:t.playground, translations:t.translations,
    "print-and-play":t.pnp, about:t.about, engineering:t.engineering, contact:t.contact, account:t.account,
    "city-line":"City Line", "tangmo-tangmo-tangmo":th?"แตงโม แตงโม แตงโม":"Tangmo Tangmo Tangmo",
    possessed:"Possessed","cat-avenue":"Cat Avenue","potato-tomato":"Potato Tomato","neko-knows":"NEKO KNOWS"
  }
  return <>
    <div className="actions">
      {error !== "denied" && <button className="btn" onClick={() => setRefresh(n => n + 1)}>{th?"รีเฟรช":"Refresh"}</button>}
      <button className="btn" onClick={async () => { if ((await studioAuth()?.auth.signOut())?.error) setError("unavailable") }}>{t.signout}</button>
    </div>
    {error ? <p role="alert">{error === "denied" ? (th?"เฉพาะบัญชีเจ้าของสตูดิโอ":"Access is restricted to the studio owner.") : t.unavailable}</p> :
      !data ? <p role="status">{t.loading}</p> : <>
        <p>{th?"ยอดสะสมตั้งแต่เปิดใช้งานการนับ การเริ่มเกมใหม่แต่ละครั้งนับเป็นหนึ่งครั้ง":"Totals since tracking began. Starting or restarting a demo counts as one play."}</p>
        <div className="metricPanels">
          {Object.entries({ play:th?"จำนวนครั้งที่เริ่มเล่น":"Game starts", menu:th?"เมนูที่มีคนคลิกมากที่สุด":"Most clicked menus", item:th?"เกมที่มีคนคลิกมากที่สุด":"Most clicked games" }).map(([group,title]) => {
            const rows = data.counts.filter(r => r.event.startsWith(group + ":"))
            return <section className="panel" key={group}><h2>{title}</h2>
              {rows.length ? <ol>{rows.map(r => <li key={r.event}>{names[r.event.split(":")[1]]} <strong>{r.total.toLocaleString(lang)}</strong></li>)}</ol> :
                <p>{th?"ยังไม่มีข้อมูล":"No activity recorded yet."}</p>}
            </section>
          })}
        </div>
        <h2>{th?"รายการสั่งจองทั้งหมด":"All pre-orders"} ({data.orders.meta.total})</h2>
        {data.orders.data.map(o => <details className="order" key={o.id}>
          <summary>{o.gameTitle} × {o.quantity} · {o.name} · {o.status}</summary>
          <p>{new Intl.DateTimeFormat(lang,{dateStyle:"medium", timeStyle:"short",timeZone:"Asia/Bangkok"}).format(new Date(o.createdAt))} · {o.id}</p>
          <p>{o.userEmail} · {o.phone}</p>
          {o.pickupDate && <p>{th?"รับที่งาน":"Event pickup"} · {o.pickupDate}</p>}
          {o.address && <p>{t.address} · {o.address}</p>}
          {o.notes && <p>{t.notes} · {o.notes}</p>}
        </details>)}
        {!data.orders.meta.total && <p>{th?"ยังไม่มีรายการจอง":"No pre-orders yet."}</p>}
        {data.orders.meta.total > 20 && <div className="actions">
          <button disabled={page === 1} onClick={() => setPage(n=>n-1)}>{th?"ก่อนหน้า":"Previous"}</button>
          <span>{page} / {Math.ceil(data.orders.meta.total/20)}</span>
          <button disabled={page * 20 >= data.orders.meta.total} onClick={() => setPage(n=>n+1)}>{th?"ถัดไป":"Next"}</button>
        </div>}
      </>}
  </>
}
