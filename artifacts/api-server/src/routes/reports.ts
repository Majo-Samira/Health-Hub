import { Router } from "express";
import { db } from "@workspace/db";
import { appointmentsTable, billsTable, patientsTable, doctorsTable, usersTable } from "@workspace/db/schema";
import { and, count, sum, eq, gte, lte, sql } from "drizzle-orm";

const router = Router();
const asDate = (value: string) => new Date(`${value}T00:00:00`);

router.get("/appointments", async (req, res) => {
  try {
    const { dateFrom, dateTo, doctorId, status } = req.query as Record<string, string>;

    const conditions = [];
    if (dateFrom) conditions.push(gte(appointmentsTable.appointmentDate, asDate(dateFrom)));
    if (dateTo) conditions.push(lte(appointmentsTable.appointmentDate, asDate(dateTo)));
    if (doctorId) conditions.push(eq(appointmentsTable.doctorId, parseInt(doctorId)));
    if (status) conditions.push(eq(appointmentsTable.status, status as any));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const appointments = await db.select().from(appointmentsTable).where(whereClause).orderBy(appointmentsTable.appointmentDate);
    const [{ count: total }] = await db.select({ count: count() }).from(appointmentsTable).where(whereClause);

    const enriched = await Promise.all(appointments.map(async (appt) => {
      const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, appt.patientId)).limit(1);
      const doc = await db.select({ firstName: usersTable.firstName, lastName: usersTable.lastName, specialization: doctorsTable.specialization }).from(doctorsTable).innerJoin(usersTable, eq(doctorsTable.userId, usersTable.id)).where(eq(doctorsTable.id, appt.doctorId)).limit(1);
      return { ...appt, patientName: patient ? `${patient.firstName} ${patient.lastName}` : "Unknown", doctorName: doc[0] ? `Dr. ${doc[0].firstName} ${doc[0].lastName}` : "Unknown", specialization: doc[0]?.specialization || "" };
    }));

    const byStatus = await db.select({
      status: appointmentsTable.status,
      count: count(),
    }).from(appointmentsTable).where(whereClause).groupBy(appointmentsTable.status);

    return res.json({
      data: enriched,
      total: Number(total),
      summary: { byStatus: byStatus.map((r) => ({ status: r.status, count: Number(r.count) })) },
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/revenue", async (req, res) => {
  try {
    const { dateFrom, dateTo } = req.query as Record<string, string>;

    const conditions = [];
    if (dateFrom) conditions.push(gte(billsTable.createdAt, new Date(dateFrom)));
    if (dateTo) conditions.push(lte(billsTable.createdAt, new Date(dateTo)));
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [{ total: totalRevenue }] = await db.select({ total: sum(billsTable.amountPaid) }).from(billsTable).where(whereClause);
    const [{ count: paidCount }] = await db.select({ count: count() }).from(billsTable).where(and(whereClause, eq(billsTable.paymentStatus, "paid")));
    const [{ count: unpaidCount }] = await db.select({ count: count() }).from(billsTable).where(and(whereClause, eq(billsTable.paymentStatus, "unpaid")));
    const [{ count: partialCount }] = await db.select({ count: count() }).from(billsTable).where(and(whereClause, eq(billsTable.paymentStatus, "partially_paid")));

    const byMonth = await db.select({
      month: sql<string>`DATE_FORMAT(${billsTable.createdAt}, '%b %Y')`,
      revenue: sql<string>`SUM(${billsTable.amountPaid})`,
      sortMonth: sql<string>`DATE_FORMAT(${billsTable.createdAt}, '%Y-%m')`,
    })
      .from(billsTable)
      .where(whereClause)
      .groupBy(
        sql`DATE_FORMAT(${billsTable.createdAt}, '%b %Y')`,
        sql`DATE_FORMAT(${billsTable.createdAt}, '%Y-%m')`,
      )
      .orderBy(sql`DATE_FORMAT(${billsTable.createdAt}, '%Y-%m')`);

    const bills = await db.select().from(billsTable).where(whereClause).orderBy(billsTable.createdAt);
    const enrichedBills = await Promise.all(bills.map(async (bill) => {
      const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, bill.patientId)).limit(1);
      const doc = await db.select({ firstName: usersTable.firstName, lastName: usersTable.lastName }).from(doctorsTable).innerJoin(usersTable, eq(doctorsTable.userId, usersTable.id)).where(eq(doctorsTable.id, bill.doctorId)).limit(1);
      return { ...bill, patientName: patient ? `${patient.firstName} ${patient.lastName}` : "Unknown", doctorName: doc[0] ? `Dr. ${doc[0].firstName} ${doc[0].lastName}` : "Unknown", consultationFee: Number(bill.consultationFee), medicineCharges: Number(bill.medicineCharges), testCharges: Number(bill.testCharges), additionalCharges: Number(bill.additionalCharges), totalAmount: Number(bill.totalAmount), amountPaid: Number(bill.amountPaid), balance: Number(bill.balance) };
    }));

    return res.json({
      totalRevenue: Number(totalRevenue) || 0,
      paidCount: Number(paidCount),
      unpaidCount: Number(unpaidCount),
      partialCount: Number(partialCount),
      byMonth: byMonth.map((r) => ({ month: r.month, revenue: Number(r.revenue) })),
      bills: enrichedBills,
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
