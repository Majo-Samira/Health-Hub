import { mysqlTable, int, varchar, text, timestamp, date, mysqlEnum } from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { doctorsTable } from "./doctors";
import { patientsTable } from "./patients";

export const appointmentStatusEnumValues = [
  "pending",
  "approved",
  "rejected",
  "completed",
  "cancelled",
] as const;

export const appointmentsTable = mysqlTable("appointments", {
  id: int("id").autoincrement().primaryKey(),
  patientId: int("patient_id").notNull().references(() => patientsTable.id, { onDelete: "cascade" }),
  doctorId: int("doctor_id").notNull().references(() => doctorsTable.id, { onDelete: "cascade" }),
  appointmentDate: date("appointment_date").notNull(),
  appointmentTime: varchar("appointment_time", { length: 20 }).notNull(),
  reason: text("reason"),
  status: mysqlEnum("status", appointmentStatusEnumValues).notNull().default("pending"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow(),
});

export const insertAppointmentSchema = createInsertSchema(appointmentsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
export type Appointment = typeof appointmentsTable.$inferSelect;
