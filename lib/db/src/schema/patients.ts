import { mysqlTable, int, varchar, text, timestamp, date, mysqlEnum } from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { statusEnumValues } from "./users";

export const genderEnumValues = ["male", "female", "other"] as const;

export const patientsTable = mysqlTable("patients", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").references(() => usersTable.id, { onDelete: "set null" }),
  firstName: varchar("first_name", { length: 255 }).notNull(),
  lastName: varchar("last_name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 50 }).notNull(),
  gender: mysqlEnum("gender", genderEnumValues).notNull(),
  dateOfBirth: date("date_of_birth").notNull(),
  address: text("address"),
  emergencyContact: varchar("emergency_contact", { length: 50 }),
  bloodGroup: varchar("blood_group", { length: 20 }),
  status: mysqlEnum("status", statusEnumValues).notNull().default("active"),
  registrationDate: timestamp("registration_date", { mode: "date" }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow(),
});

export const insertPatientSchema = createInsertSchema(patientsTable).omit({ id: true, createdAt: true, updatedAt: true, registrationDate: true });
export type InsertPatient = z.infer<typeof insertPatientSchema>;
export type Patient = typeof patientsTable.$inferSelect;
