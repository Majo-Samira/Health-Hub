import { mysqlTable, int, varchar, timestamp, decimal, mysqlEnum } from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const availabilityEnumValues = ["available", "unavailable"] as const;

export const doctorsTable = mysqlTable("doctors", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  phone: varchar("phone", { length: 50 }).notNull(),
  specialization: varchar("specialization", { length: 255 }).notNull(),
  qualification: varchar("qualification", { length: 255 }).notNull(),
  consultationFee: decimal("consultation_fee", { precision: 10, scale: 2 }).notNull().default("0"),
  availabilityStatus: mysqlEnum("availability_status", availabilityEnumValues).notNull().default("available"),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow(),
});

export const insertDoctorSchema = createInsertSchema(doctorsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDoctor = z.infer<typeof insertDoctorSchema>;
export type Doctor = typeof doctorsTable.$inferSelect;
