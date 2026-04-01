import { Router } from "express";
import { db } from "@workspace/db";
import { prescriptionsTable, patientsTable, doctorsTable, usersTable, appointmentsTable } from "@workspace/db/schema";
import { eq, and, count, desc } from "drizzle-orm";

const router = Router();

async function enrichPrescription(presc: any) {
  const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, presc.patientId)).limit(1);
  const doctor = await db.select({
    firstName: usersTable.firstName,
    lastName: usersTable.lastName,
  }).from(doctorsTable).innerJoin(usersTable, eq(doctorsTable.userId, usersTable.id)).where(eq(doctorsTable.id, presc.doctorId)).limit(1);

  return {
    ...presc,
    patientName: patient ? `${patient.firstName} ${patient.lastName}` : "Unknown",
    doctorName: doctor[0] ? `Dr. ${doctor[0].firstName} ${doctor[0].lastName}` : "Unknown",
    medicines: Array.isArray(presc.medicines) ? presc.medicines : [],
  };
}

router.get("/", async (req, res) => {
  try {
    const { patientId, doctorId, appointmentId, page = "1", limit = "20" } = req.query as Record<string, string>;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    if (patientId) conditions.push(eq(prescriptionsTable.patientId, parseInt(patientId)));
    if (doctorId) conditions.push(eq(prescriptionsTable.doctorId, parseInt(doctorId)));
    if (appointmentId) conditions.push(eq(prescriptionsTable.appointmentId, parseInt(appointmentId)));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const prescriptions = await db.select().from(prescriptionsTable).where(whereClause)
      .limit(limitNum).offset(offset).orderBy(prescriptionsTable.createdAt);
    const [{ count: total }] = await db.select({ count: count() }).from(prescriptionsTable).where(whereClause);

    const enriched = await Promise.all(prescriptions.map(enrichPrescription));

    return res.json({
      prescriptions: enriched,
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
    const { appointmentId, diagnosis, symptoms, medicines, additionalNotes } = req.body;
    if (!appointmentId || !diagnosis || !medicines) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const [appt] = await db.select().from(appointmentsTable).where(eq(appointmentsTable.id, parseInt(appointmentId))).limit(1);
    if (!appt) return res.status(404).json({ message: "Appointment not found" });

    await db.insert(prescriptionsTable).values({
      appointmentId: parseInt(appointmentId),
      patientId: appt.patientId,
      doctorId: appt.doctorId,
      diagnosis,
      symptoms: symptoms || null,
      medicines: medicines,
      additionalNotes: additionalNotes || null,
      prescriptionDate: new Date(),
    });

    const [presc] = await db.select().from(prescriptionsTable)
      .where(eq(prescriptionsTable.appointmentId, parseInt(appointmentId)))
      .orderBy(desc(prescriptionsTable.id))
      .limit(1);
    if (!presc) {
      throw new Error("Failed to create prescription");
    }

    const enriched = await enrichPrescription(presc);
    return res.status(201).json(enriched);
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [presc] = await db.select().from(prescriptionsTable).where(eq(prescriptionsTable.id, id)).limit(1);
    if (!presc) return res.status(404).json({ message: "Prescription not found" });
    const enriched = await enrichPrescription(presc);
    return res.json(enriched);
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { diagnosis, symptoms, medicines, additionalNotes } = req.body;
    const updates: Record<string, any> = { updatedAt: new Date() };
    if (diagnosis) updates.diagnosis = diagnosis;
    if (symptoms !== undefined) updates.symptoms = symptoms;
    if (medicines) updates.medicines = medicines;
    if (additionalNotes !== undefined) updates.additionalNotes = additionalNotes;

    await db.update(prescriptionsTable).set(updates).where(eq(prescriptionsTable.id, id));
    const [presc] = await db.select().from(prescriptionsTable).where(eq(prescriptionsTable.id, id)).limit(1);
    if (!presc) return res.status(404).json({ message: "Prescription not found" });
    const enriched = await enrichPrescription(presc);
    return res.json(enriched);
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(prescriptionsTable).where(eq(prescriptionsTable.id, id));
    return res.json({ message: "Prescription deleted" });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
