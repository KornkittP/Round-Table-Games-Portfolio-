import { activityCounts, db, desc, sql } from "@repo/database"
import { Elysia, status } from "elysia"
import z from "zod"
import { rateLimit } from "../../lib/rate-limit.js"
import { authPlugin } from "../auth/index.js"
import { GetPreorderList } from "../preorders/use-cases.js"
import { activityEvents } from "./events.js"

export const activityModule = new Elysia().post("/activity", async ({ body }) => {
  await db.insert(activityCounts).values({ event: body.event, total: 1 })
    .onConflictDoUpdate({ target: activityCounts.event, set: { total: sql`${activityCounts.total} + 1` } })
  return status(204)
}, {
  body: z.object({ event: z.enum(activityEvents) }).strict(),
  beforeHandle: rateLimit({ limit: 1200, windowMs: 60000, key: () => "activity" })
})

export const backofficeModule = new Elysia().use(authPlugin)
  .get("/backoffice", async ({ query }) => {
    const [counts, orders] = await Promise.all([
      db.select().from(activityCounts).orderBy(desc(activityCounts.total), activityCounts.event),
      GetPreorderList.execute({ page: query.page, pageSize: 20 })
    ])
    return { counts, orders }
  }, {
    query: z.object({ page: z.coerce.number().int().min(1).max(100000).default(1) }),
    beforeHandle: ({ user, set }) => {
      set.headers["Cache-Control"] = "private, no-store"
      if (user.id !== process.env.STUDIO_OWNER_USER_ID) throw status(403, "Owner access required")
    }
  })
