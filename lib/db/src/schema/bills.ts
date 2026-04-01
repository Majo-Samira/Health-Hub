import { mysqlTable, int, varchar, text, timestamp, decimal, mysqlEnum } from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { appointmentsTable } from "./appointments";
import { patientsTable } from "./patients";
import { doctorsTable } from "./doctors";

export const paymentStatusEnumValues = ["unpaid", "partially_paid", "paid"] as const;

export const billsTable = mysqlTable("bills", {
  id: int("id").autoincrement().primaryKey(),
  receiptNumber: varchar("receipt_number", { length: 50 }).notNull().unique(),
  appointmentId: int("appointment_id").notNull().references(() => appointmentsTable.id, { onDelete: "cascade" }),
  patientId: int("patient_id").notNull().references(() => patientsTable.id, { onDelete: "cascade" }),
  doctorId: int("doctor_id").notNull().references(() => doctorsTable.id, { onDelete: "cascade" }),
  consultationFee: decimal("consultation_fee", { precision: 10, scale: 2 }).notNull().default("0"),
  medicineCharges: decimal("medicine_charges", { precision: 10, scale: 2 }).notNull().default("0"),
  testCharges: decimal("test_charges", { precision: 10, scale: 2 }).notNull().default("0"),
  additionalCharges: decimal("additional_charges", { precision: 10, scale: 2 }).notNull().default("0"),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull().default("0"),
  amountPaid: decimal("amount_paid", { precision: 10, scale: 2 }).notNull().default("0"),
  balance: decimal("balance", { precision: 10, scale: 2 }).notNull().default("0"),
  paymentStatus: mysqlEnum("payment_status", paymentStatusEnumValues).notNull().default("unpaid"),
  paymentDate: timestamp("payment_date", { mode: "date" }),
  paymentMethod: varchar("payment_method", { length: 50 }),
  notes: text("notes"),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow(),
});

export const insertBillSchema = createInsertSchema(billsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertBill = z.infer<typeof insertBillSchema>;
export type Bill = typeof billsTable.$inferSelect;
