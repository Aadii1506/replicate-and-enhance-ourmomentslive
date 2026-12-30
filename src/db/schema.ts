import { pgTable, uuid, varchar, boolean, integer, timestamp, jsonb, serial } from "drizzle-orm/pg-core";
import type { GiftContent } from "@/lib/gifts";

export const gifts = pgTable("gifts", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 96 }).notNull().unique(),
  ownerToken: varchar("owner_token", { length: 96 }).notNull(),
  occasion: varchar("occasion", { length: 40 }).notNull(),
  recipientName: varchar("recipient_name", { length: 120 }).notNull(),
  senderName: varchar("sender_name", { length: 120 }).notNull(),
  headline: varchar("headline", { length: 200 }).notNull(),
  theme: varchar("theme", { length: 32 }).notNull().default("rose"),
  isPublished: boolean("is_published").notNull().default(false),
  accessCode: varchar("access_code", { length: 24 }),
  unlockAt: timestamp("unlock_at", { withTimezone: true }),
  views: integer("views").notNull().default(0),
  content: jsonb("content").$type<GiftContent>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const giftInteractions = pgTable("gift_interactions", {
  id: serial("id").primaryKey(),
  giftId: uuid("gift_id").notNull().references(() => gifts.id, { onDelete: "cascade" }),
  kind: varchar("kind", { length: 40 }).notNull(),
  payload: jsonb("payload").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
