import { integer, pgTable, varchar } from "drizzle-orm/pg-core"

export const activityCounts = pgTable("portfolio_activity_counts", {
  event: varchar("event").primaryKey(),
  total: integer("total").notNull()
}).enableRLS()
