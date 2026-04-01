import { Router } from "express";
import { db } from "@workspace/db";
import { appointmentsTable, patientsTable, doctorsTable, usersTable } from "@workspace/db/schema";
import { eq, and, count, sql, gte, lte, between, desc } from "drizzle-orm";

const router = Router();
const asDate = (value: string) => new Date(`${value}T00:00:00`);

async function enrichAppointment(appt: any) {
  const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, appt.patientId)).limit(1);
  const doctor = await db.select({
    firstName: usersTable.firstName,
    lastName: usersTable.lastName,
    specialization: doctorsTable.specialization,
  }).from(doctorsTable).innerJoin(usersTable, eq(doctorsTable.userId, usersTable.id)).where(eq(doctorsTable.id, appt.doctorId)).limit(1);

  return {
    ...appt,
    patientName: patient ? `${patient.firstName} ${patient.lastName}` : "Unknown",
    doctorName: doctor[0] ? `Dr. ${doctor[0].firstName} ${doctor[0].lastName}` : "Unknown",
    specialization: doctor[0]?.specialization || "",
  };
}

router.get("/", async (req, res) => {
  try {
    const { status, doctorId, patientId, date, dateFrom, dateTo, page = "1", limit = "20" } = req.query as Record<string, string>;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    if (status) conditions.push(eq(appointmentsTable.status, status as any));
    if (doctorId) conditions.push(eq(appointmentsTable.doctorId, parseInt(doctorId)));
    if (patientId) conditions.push(eq(appointmentsTable.patientId, parseInt(patientId)));
    if (date) conditions.push(eq(appointmentsTable.appointmentDate, asDate(date)));
    if (dateFrom) conditions.push(gte(appointmentsTable.appointmentDate, asDate(dateFrom)));
    if (dateTo) conditions.push(lte(appointmentsTable.appointmentDate, asDate(dateTo)));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const appointments = await db.select().from(appointmentsTable).where(whereClause)
      .limit(limitNum).offset(offset).orderBy(appointmentsTable.appointmentDate);
    const [{ count: total }] = await db.select({ count: count() }).from(appointmentsTable).where(whereClause);

    const enriched = await Promise.all(appointments.map(enrichAppointment));

    return res.json({
      appointments: enriched,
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
    const { patientId, doctorId, appointmentDate, appointmentTime, reason } = req.body;
    if (!patientId || !doctorId || !appointmentDate || !appointmentTime) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    await db.insert(appointmentsTable).values({
      patientId: parseInt(patientId),
      doctorId: parseInt(doctorId),
      appointmentDate: asDate(appointmentDate),
      appointmentTime,
      reason: reason || null,
      status: "pending",
    });

    const [appt] = await db.select().from(appointmentsTable)
      .where(and(
        eq(appointmentsTable.patientId, parseInt(patientId)),
        eq(appointmentsTable.doctorId, parseInt(doctorId)),
        eq(appointmentsTable.appointmentDate, asDate(appointmentDate)),
        eq(appointmentsTable.appointmentTime, appointmentTime),
      ))
      .orderBy(desc(appointmentsTable.id))
      .limit(1);
    if (!appt) {
      throw new Error("Failed to create appointment");
    }

    const enriched = await enrichAppointment(appt);
    return res.status(201).json(enriched);
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [appt] = await db.select().from(appointmentsTable).where(eq(appointmentsTable.id, id)).limit(1);
    if (!appt) return res.status(404).json({ message: "Appointment not found" });
    const enriched = await enrichAppointment(appt);
    return res.json(enriched);
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { appointmentDate, appointmentTime, reason, status, notes } = req.body;

    const updates: Record<string, any> = { updatedAt: new Date() };
    if (appointmentDate) updates.appointmentDate = appointmentDate;
    if (appointmentTime) updates.appointmentTime = appointmentTime;
    if (reason !== undefined) updates.reason = reason;
    if (status) updates.status = status;
    if (notes !== undefined) updates.notes = notes;

    await db.update(appointmentsTable).set(updates).where(eq(appointmentsTable.id, id));
    const [appt] = await db.select().from(appointmentsTable).where(eq(appointmentsTable.id, id)).limit(1);
    if (!appt) return res.status(404).json({ message: "Appointment not found" });
    const enriched = await enrichAppointment(appt);
    return res.json(enriched);
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(appointmentsTable).where(eq(appointmentsTable.id, id));
    return res.json({ message: "Appointment deleted" });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
