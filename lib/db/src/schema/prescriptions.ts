import { mysqlTable, int, text, timestamp, date, json } from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { appointmentsTable } from "./appointments";
import { patientsTable } from "./patients";
import { doctorsTable } from "./doctors";

export const prescriptionsTable = mysqlTable("prescriptions", {
  id: int("id").autoincrement().primaryKey(),
  appointmentId: int("appointment_id").notNull().references(() => appointmentsTable.id, { onDelete: "cascade" }),
  patientId: int("patient_id").notNull().references(() => patientsTable.id, { onDelete: "cascade" }),
  doctorId: int("doctor_id").notNull().references(() => doctorsTable.id, { onDelete: "cascade" }),
  diagnosis: text("diagnosis").notNull(),
  symptoms: text("symptoms"),
  medicines: json("medicines").$type<Array<{ name: string; dosage: string; frequency: string; duration: string }>>().notNull(),
  additionalNotes: text("additional_notes"),
  prescriptionDate: date("prescription_date").notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow(),
});

export const insertPrescriptionSchema = createInsertSchema(prescriptionsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPrescription = z.infer<typeof insertPrescriptionSchema>;
export type Prescription = typeof prescriptionsTable.$inferSelect;
