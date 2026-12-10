import { Elysia, status } from "elysia"
import { db, eq, paymentProofs } from "@repo/database"
import { rateLimit } from "../../lib/rate-limit.js"
import { authPlugin } from "../auth/index.js"
import type { AuthUser } from "../auth/models.js"
import { requiredPermissions } from "../role/use-cases.js"
import { PreorderCreateModel, PreorderListModel, PreorderModel, PreorderUpdateStatusModel } from "./models.js"
import { CreatePreorder, GetMyPreorders, GetPreorderList, UpdatePreorderStatus } from "./use-cases.js"

const createChecks = [
  requiredPermissions(["preorders::create"]),
  rateLimit<{ user: AuthUser }>({ limit: 5, windowMs: 60_000, key: ({ user }) => user.id })
]

export const preordersModule = new Elysia({ prefix: "/preorders" })
  .use(authPlugin)
  .post("/", async ({ body, user }) => await CreatePreorder.execute(user, body), {
    body: PreorderCreateModel.bodySchema,
    beforeHandle: createChecks,
    response: { 200: PreorderModel.responseSchema },
    detail: {
      summary: "Create pre-order",
      description: "Signed in. The game must be open for pre-orders. Max 3 active per game.",
      tags: ["Preorder"]
    }
  })
  .post("/tibm", ({ user, body }) => CreatePreorder.execute(user, { ...body, address: body.fulfillment === "delivery" ? body.address : "" }), {
    body: PreorderCreateModel.tibmReservationSchema,
    error: ({ code }) => {
      if (code === "VALIDATION") return status(422, "Invalid order details or receipt")
    },
    beforeHandle: createChecks,
    response: { 200: PreorderModel.responseSchema },
    detail: { summary: "Request copies of Tangmo for TIBM", tags: ["Preorder"] }
  })
  .post("/with-receipt", ({ user, body }) => CreatePreorder.execute(user, body), {
    body: PreorderCreateModel.receiptOrderSchema,
    error: ({ code }) => {
      if (code === "VALIDATION") return status(422, "Invalid order details or receipt")
    },
    beforeHandle: createChecks,
    response: { 200: PreorderModel.responseSchema },
    detail: { summary: "Submit a pre-order with proof of payment for review", tags: ["Preorder"] }
  })
  .get("/:id/payment-proof", async ({ params }) => {
    const [proof] = await db.select().from(paymentProofs).where(eq(paymentProofs.preorderId, params.id))
    if (!proof) throw status(404, "No payment proof for this pre-order")
    const extension = proof.mimeType === "image/png" ? "png" : "jpg"
    return new Response(Buffer.from(proof.data, "base64"), { headers: {
      "Content-Type": proof.mimeType,
      "Content-Disposition": `attachment; filename="receipt-${params.id}.${extension}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff"
    } })
  }, {
    params: PreorderModel.paramsSchema,
    beforeHandle: requiredPermissions(["preorders::manage"]),
    detail: { summary: "Download payment proof for review (admin only)", tags: ["Preorder"] }
  })
  .get("/mine", async ({ user }) => await GetMyPreorders.execute(user.id), {
    beforeHandle: requiredPermissions(["preorders::read"]),
    response: { 200: PreorderListModel.mineResponseSchema },
    detail: { summary: "Get my pre-orders", tags: ["Preorder"] }
  })
  .get("/", async ({ query }) => await GetPreorderList.execute(query), {
    query: PreorderListModel.querySchema,
    beforeHandle: requiredPermissions(["preorders::manage"]),
    response: { 200: PreorderListModel.responseSchema },
    detail: {
      summary: "Get pre-order list",
      description: "Admin only. Filter by game, status, or search name, phone, email.",
      tags: ["Preorder"]
    }
  })
  .patch(
    "/:id/status",
    async ({ params, body, user }) => await UpdatePreorderStatus.execute(params.id, body, user),
    {
      params: PreorderModel.paramsSchema,
      body: PreorderUpdateStatusModel.bodySchema,
      beforeHandle: requiredPermissions(["preorders::manage"]),
      response: { 200: PreorderModel.responseSchema },
      detail: { summary: "Update pre-order status", description: "Admin only.", tags: ["Preorder"] }
    }
  )
