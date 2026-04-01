import { Router } from "express";
import { db } from "@workspace/db";
import { billsTable, patientsTable, doctorsTable, usersTable, appointmentsTable } from "@workspace/db/schema";
import { eq, and, count, gte, lte, sum, desc } from "drizzle-orm";

const router = Router();

function generateReceiptNumber() {
  const prefix = "RCP";
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, "0");
  return `${prefix}-${timestamp}-${random}`;
}

async function enrichBill(bill: any) {
  const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, bill.patientId)).limit(1);
  const doctor = await db.select({
    firstName: usersTable.firstName,
    lastName: usersTable.lastName,
  }).from(doctorsTable).innerJoin(usersTable, eq(doctorsTable.userId, usersTable.id)).where(eq(doctorsTable.id, bill.doctorId)).limit(1);

  return {
    ...bill,
    patientName: patient ? `${patient.firstName} ${patient.lastName}` : "Unknown",
    doctorName: doctor[0] ? `Dr. ${doctor[0].firstName} ${doctor[0].lastName}` : "Unknown",
    consultationFee: Number(bill.consultationFee),
    medicineCharges: Number(bill.medicineCharges),
    testCharges: Number(bill.testCharges),
    additionalCharges: Number(bill.additionalCharges),
    totalAmount: Number(bill.totalAmount),
    amountPaid: Number(bill.amountPaid),
    balance: Number(bill.balance),
  };
}

router.get("/", async (req, res) => {
  try {
    const { patientId, doctorId, status, dateFrom, dateTo, page = "1", limit = "20" } = req.query as Record<string, string>;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    if (patientId) conditions.push(eq(billsTable.patientId, parseInt(patientId)));
    if (doctorId) conditions.push(eq(billsTable.doctorId, parseInt(doctorId)));
    if (status) conditions.push(eq(billsTable.paymentStatus, status as any));
    if (dateFrom) conditions.push(gte(billsTable.createdAt, new Date(dateFrom)));
    if (dateTo) conditions.push(lte(billsTable.createdAt, new Date(dateTo)));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const bills = await db.select().from(billsTable).where(whereClause)
      .limit(limitNum).offset(offset).orderBy(billsTable.createdAt);
    const [{ count: total }] = await db.select({ count: count() }).from(billsTable).where(whereClause);

    const enriched = await Promise.all(bills.map(enrichBill));

    return res.json({
      bills: enriched,
      total: Number(total),
      page: pageNum,
      limit: limitNum,
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { appointmentId, consultationFee, medicineCharges = 0, testCharges = 0, additionalCharges = 0, amountPaid = 0, paymentMethod, notes } = req.body;

    if (!appointmentId || consultationFee === undefined) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const [appt] = await db.select().from(appointmentsTable).where(eq(appointmentsTable.id, parseInt(appointmentId))).limit(1);
    if (!appt) return res.status(404).json({ message: "Appointment not found" });

    const total = Number(consultationFee) + Number(medicineCharges) + Number(testCharges) + Number(additionalCharges);
    const balance = total - Number(amountPaid);
    let paymentStatus: "unpaid" | "partially_paid" | "paid" = "unpaid";
    if (Number(amountPaid) >= total) paymentStatus = "paid";
    else if (Number(amountPaid) > 0) paymentStatus = "partially_paid";

    await db.insert(billsTable).values({
      receiptNumber: generateReceiptNumber(),
      appointmentId: parseInt(appointmentId),
      patientId: appt.patientId,
      doctorId: appt.doctorId,
      consultationFee: String(consultationFee),
      medicineCharges: String(medicineCharges),
      testCharges: String(testCharges),
      additionalCharges: String(additionalCharges),
      totalAmount: String(total),
      amountPaid: String(amountPaid),
      balance: String(balance),
      paymentStatus,
      paymentDate: Number(amountPaid) > 0 ? new Date() : null,
      paymentMethod: paymentMethod || null,
      notes: notes || null,
    });

    const [bill] = await db.select().from(billsTable)
      .where(eq(billsTable.appointmentId, parseInt(appointmentId)))
      .orderBy(desc(billsTable.id))
      .limit(1);
    if (!bill) {
      throw new Error("Failed to create bill");
    }

    const enriched = await enrichBill(bill);
    return res.status(201).json(enriched);
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [bill] = await db.select().from(billsTable).where(eq(billsTable.id, id)).limit(1);
    if (!bill) return res.status(404).json({ message: "Bill not found" });
    const enriched = await enrichBill(bill);
    return res.json(enriched);
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [existing] = await db.select().from(billsTable).where(eq(billsTable.id, id)).limit(1);
    if (!existing) return res.status(404).json({ message: "Bill not found" });

    const { consultationFee, medicineCharges, testCharges, additionalCharges, amountPaid, paymentMethod, notes } = req.body;

    const newConsultation = consultationFee !== undefined ? Number(consultationFee) : Number(existing.consultationFee);
    const newMedicine = medicineCharges !== undefined ? Number(medicineCharges) : Number(existing.medicineCharges);
    const newTest = testCharges !== undefined ? Number(testCharges) : Number(existing.testCharges);
    const newAdditional = additionalCharges !== undefined ? Number(additionalCharges) : Number(existing.additionalCharges);
    const newPaid = amountPaid !== undefined ? Number(amountPaid) : Number(existing.amountPaid);

    const total = newConsultation + newMedicine + newTest + newAdditional;
    const balance = total - newPaid;
    let paymentStatus: "unpaid" | "partially_paid" | "paid" = "unpaid";
    if (newPaid >= total) paymentStatus = "paid";
    else if (newPaid > 0) paymentStatus = "partially_paid";

    const updates: Record<string, any> = {
      consultationFee: String(newConsultation),
      medicineCharges: String(newMedicine),
      testCharges: String(newTest),
      additionalCharges: String(newAdditional),
      totalAmount: String(total),
      amountPaid: String(newPaid),
      balance: String(balance),
      paymentStatus,
      paymentDate: newPaid > 0 ? new Date() : existing.paymentDate,
      updatedAt: new Date(),
    };
    if (paymentMethod) updates.paymentMethod = paymentMethod;
    if (notes !== undefined) updates.notes = notes;

    await db.update(billsTable).set(updates).where(eq(billsTable.id, id));
    const [bill] = await db.select().from(billsTable).where(eq(billsTable.id, id)).limit(1);
    if (!bill) return res.status(404).json({ message: "Bill not found" });
    const enriched = await enrichBill(bill);
    return res.json(enriched);
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(billsTable).where(eq(billsTable.id, id));
    return res.json({ message: "Bill deleted" });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
