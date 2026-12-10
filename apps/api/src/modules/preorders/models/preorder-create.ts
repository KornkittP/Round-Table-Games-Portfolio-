import z from "zod"

const text = (min: number, max: number) => z.string().trim().min(min).max(max)

export namespace PreorderCreateModel {
  export const bodySchema = z.object({
    gameSlug: text(1, 100),
    name: text(1, 120),
    phone: z
      .string()
      .trim()
      .regex(/^[0-9+\-\s()]{8,20}$/, "phone must be 8 to 20 digits, spaces, + - ( )"),
    address: text(5, 500),
    quantity: z.number().int().min(1).max(10),
    notes: text(0, 500).optional()
  })

  export type Body = z.infer<typeof bodySchema>
  const tibmBase = bodySchema.omit({ address: true }).extend({
    gameSlug: z.literal("tangmo-tangmo-tangmo")
  })
  const maxBytes = 2 * 1024 * 1024
  export const proofSchema = z.object({
    mimeType: z.enum(["image/png", "image/jpeg"]),
    data: z.string().min(4).max(4 * Math.ceil(maxBytes / 3))
  }).refine(({ data, mimeType }) => {
    if (data.length > 4 * Math.ceil(maxBytes / 3)) return false
    const image = Buffer.from(data, "base64")
    if (image.length > maxBytes || image.toString("base64") !== data) return false
    return mimeType === "image/png"
      ? image.subarray(0, 8).toString("hex") === "89504e470d0a1a0a"
      : image.subarray(0, 3).toString("hex") === "ffd8ff"
  }, "Upload a PNG or JPEG receipt up to 2 MiB")
  export const tibmReservationSchema = z.discriminatedUnion("fulfillment", [
    tibmBase.extend({ fulfillment: z.literal("delivery"), address: bodySchema.shape.address, paymentProof: proofSchema }),
    tibmBase.extend({ fulfillment: z.literal("pickup"), pickupDate: z.enum(["2026-12-12", "2026-12-13"]) })
  ])
  export const receiptOrderSchema = bodySchema.extend({ paymentProof: proofSchema })
  export type PaymentProof = z.infer<typeof proofSchema>
}
