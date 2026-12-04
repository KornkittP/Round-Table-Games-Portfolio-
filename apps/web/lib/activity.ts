import { activityEvents, type ActivityEvent } from "../../api/src/modules/backoffice/events"

export function recordActivity(event: string) {
  const api = process.env.NEXT_PUBLIC_API_URL
  if (!api || !activityEvents.includes(event as ActivityEvent)) return
  void fetch(api + "/activity", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event }), keepalive: true, credentials: "omit", referrerPolicy: "no-referrer"
  }).catch(() => {})
}
