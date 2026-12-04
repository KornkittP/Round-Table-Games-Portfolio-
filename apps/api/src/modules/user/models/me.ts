import { userSelectSchema } from "@repo/database"
import z from "zod"

export namespace MeModel {
  export const responseSchema = userSelectSchema.pick({
    id: true,
    email: true,
    name: true,
    role: true
  }).extend({ studioOwner: z.boolean() })

  export type Response = z.infer<typeof responseSchema>
}
