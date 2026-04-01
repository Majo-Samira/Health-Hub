import { Router } from "express";
import { db } from "@workspace/db";
import {
  usersTable,
  doctorsTable,
  patientsTable,
  appointmentsTable,
  prescriptionsTable,
  billsTable
} from "@workspace/db/schema";
import { eq, count, sum, and, gte, lte, sql } from "drizzle-orm";

const router = Router();
const startOfToday = () => {
  const value = new Date();
  value.setHours(0, 0, 0, 0);
  return value;
};

router.get("/admin", async (req, res) => {
  try {
    const [{ count: totalDoctors }] = await db.select({ count: count() }).from(doctorsTable);
    const [{ count: totalPatients }] = await db.select({ count: count() }).from(patientsTable);
    const [{ count: totalReceptionists }] = await db.select({ count: count() }).from(usersTable).where(eq(usersTable.role, "receptionist"));
    const [{ count: totalAppointments }] = await db.select({ count: count() }).from(appointmentsTable);
    const [{ count: pendingAppointments }] = await db.select({ count: count() }).from(appointmentsTable).where(eq(appointmentsTable.status, "pending"));
    const [{ count: completedAppointments }] = await db.select({ count: count() }).from(appointmentsTable).where(eq(appointmentsTable.status, "completed"));
    const [{ count: totalPrescriptions }] = await db.select({ count: count() }).from(prescriptionsTable);
    const [{ total: totalRevenue }] = await db.select({ total: sum(billsTable.amountPaid) }).from(billsTable).where(eq(billsTable.paymentStatus, "paid"));

    const recentAppointments = await db.select().from(appointmentsTable).orderBy(appointmentsTable.createdAt).limit(10);

    const enrichedRecent = await Promise.all(recentAppointments.map(async (appt) => {
      const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, appt.patientId)).limit(1);
      const doctor = await db.select({ firstName: usersTable.firstName, lastName: usersTable.lastName, specialization: doctorsTable.specialization }).from(doctorsTable).innerJoin(usersTable, eq(doctorsTable.userId, usersTable.id)).where(eq(doctorsTable.id, appt.doctorId)).limit(1);
      return {
        ...appt,
        patientName: patient ? `${patient.firstName} ${patient.lastName}` : "Unknown",
        doctorName: doctor[0] ? `Dr. ${doctor[0].firstName} ${doctor[0].lastName}` : "Unknown",
        specialization: doctor[0]?.specialization || "",
      };
    }));

    const monthlyRevenue = await db.select({
      month: sql<string>`DATE_FORMAT(${billsTable.createdAt}, '%b %Y')`,
      revenue: sql<string>`SUM(${billsTable.amountPaid})`,
      sortMonth: sql<string>`DATE_FORMAT(${billsTable.createdAt}, '%Y-%m')`,
    })
      .from(billsTable)
      .where(eq(billsTable.paymentStatus, "paid"))
      .groupBy(
        sql`DATE_FORMAT(${billsTable.createdAt}, '%b %Y')`,
        sql`DATE_FORMAT(${billsTable.createdAt}, '%Y-%m')`,
      )
      .orderBy(sql`DATE_FORMAT(${billsTable.createdAt}, '%Y-%m')`)
      .limit(12);

    const appointmentsByStatus = await db.select({
      status: appointmentsTable.status,
      count: count(),
    }).from(appointmentsTable).groupBy(appointmentsTable.status);

    return res.json({
      totalDoctors: Number(totalDoctors),
      totalPatients: Number(totalPatients),
      totalReceptionists: Number(totalReceptionists),
      totalAppointments: Number(totalAppointments),
      pendingAppointments: Number(pendingAppointments),
      completedAppointments: Number(completedAppointments),
      totalPrescriptions: Number(totalPrescriptions),
      totalRevenue: Number(totalRevenue) || 0,
      recentAppointments: enrichedRecent,
      monthlyRevenue: monthlyRevenue.map((r) => ({ month: r.month, revenue: Number(r.revenue) })),
      appointmentsByStatus: appointmentsByStatus.map((r) => ({ status: r.status, count: Number(r.count) })),
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/doctor", async (req, res) => {
  try {
    if (!req.session.userId) return res.status(401).json({ message: "Not authenticated" });

    const [doctor] = await db.select().from(doctorsTable).where(eq(doctorsTable.userId, req.session.userId)).limit(1);
    if (!doctor) return res.status(403).json({ message: "Not a doctor" });

    const today = startOfToday();

    const [{ count: todayAppts }] = await db.select({ count: count() }).from(appointmentsTable).where(and(eq(appointmentsTable.doctorId, doctor.id), eq(appointmentsTable.appointmentDate, today)));
    const [{ count: pendingAppts }] = await db.select({ count: count() }).from(appointmentsTable).where(and(eq(appointmentsTable.doctorId, doctor.id), eq(appointmentsTable.status, "pending")));
    const [{ count: completedAppts }] = await db.select({ count: count() }).from(appointmentsTable).where(and(eq(appointmentsTable.doctorId, doctor.id), eq(appointmentsTable.status, "completed")));
    const [{ count: totalPrescs }] = await db.select({ count: count() }).from(prescriptionsTable).where(eq(prescriptionsTable.doctorId, doctor.id));

    const upcomingAppointments = await db.select().from(appointmentsTable).where(and(eq(appointmentsTable.doctorId, doctor.id), eq(appointmentsTable.status, "pending"))).orderBy(appointmentsTable.appointmentDate).limit(5);

    const enrichedUpcoming = await Promise.all(upcomingAppointments.map(async (appt) => {
      const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, appt.patientId)).limit(1);
      const doc = await db.select({ firstName: usersTable.firstName, lastName: usersTable.lastName, specialization: doctorsTable.specialization }).from(doctorsTable).innerJoin(usersTable, eq(doctorsTable.userId, usersTable.id)).where(eq(doctorsTable.id, appt.doctorId)).limit(1);
      return { ...appt, patientName: patient ? `${patient.firstName} ${patient.lastName}` : "Unknown", doctorName: doc[0] ? `Dr. ${doc[0].firstName} ${doc[0].lastName}` : "Unknown", specialization: doc[0]?.specialization || "" };
    }));

    const recentPrescriptions = await db.select().from(prescriptionsTable).where(eq(prescriptionsTable.doctorId, doctor.id)).orderBy(prescriptionsTable.createdAt).limit(5);
    const enrichedPrescs = await Promise.all(recentPrescriptions.map(async (p) => {
      const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, p.patientId)).limit(1);
      return { ...p, patientName: patient ? `${patient.firstName} ${patient.lastName}` : "Unknown", doctorName: "Dr.", medicines: Array.isArray(p.medicines) ? p.medicines : [] };
    }));

    return res.json({
      todayAppointments: Number(todayAppts),
      pendingAppointments: Number(pendingAppts),
      completedConsultations: Number(completedAppts),
      totalPrescriptions: Number(totalPrescs),
      upcomingAppointments: enrichedUpcoming,
      recentPrescriptions: enrichedPrescs,
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/receptionist", async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const today = startOfToday();

    const [{ count: patientsToday }] = await db.select({ count: count() }).from(patientsTable).where(gte(patientsTable.registrationDate, startOfDay));
    const [{ count: apptToday }] = await db.select({ count: count() }).from(appointmentsTable).where(eq(appointmentsTable.appointmentDate, today));
    const [{ count: pendingBills }] = await db.select({ count: count() }).from(billsTable).where(eq(billsTable.paymentStatus, "unpaid"));
    const [{ total: paymentsToday }] = await db.select({ total: sum(billsTable.amountPaid) }).from(billsTable).where(gte(billsTable.paymentDate, startOfDay));

    const recentAppointments = await db.select().from(appointmentsTable).orderBy(appointmentsTable.createdAt).limit(5);
    const enrichedAppt = await Promise.all(recentAppointments.map(async (appt) => {
      const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, appt.patientId)).limit(1);
      const doc = await db.select({ firstName: usersTable.firstName, lastName: usersTable.lastName, specialization: doctorsTable.specialization }).from(doctorsTable).innerJoin(usersTable, eq(doctorsTable.userId, usersTable.id)).where(eq(doctorsTable.id, appt.doctorId)).limit(1);
      return { ...appt, patientName: patient ? `${patient.firstName} ${patient.lastName}` : "Unknown", doctorName: doc[0] ? `Dr. ${doc[0].firstName} ${doc[0].lastName}` : "Unknown", specialization: doc[0]?.specialization || "" };
    }));

    const recentBills = await db.select().from(billsTable).orderBy(billsTable.createdAt).limit(5);
    const enrichedBills = await Promise.all(recentBills.map(async (bill) => {
      const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, bill.patientId)).limit(1);
      const doc = await db.select({ firstName: usersTable.firstName, lastName: usersTable.lastName }).from(doctorsTable).innerJoin(usersTable, eq(doctorsTable.userId, usersTable.id)).where(eq(doctorsTable.id, bill.doctorId)).limit(1);
      return { ...bill, patientName: patient ? `${patient.firstName} ${patient.lastName}` : "Unknown", doctorName: doc[0] ? `Dr. ${doc[0].firstName} ${doc[0].lastName}` : "Unknown", consultationFee: Number(bill.consultationFee), medicineCharges: Number(bill.medicineCharges), testCharges: Number(bill.testCharges), additionalCharges: Number(bill.additionalCharges), totalAmount: Number(bill.totalAmount), amountPaid: Number(bill.amountPaid), balance: Number(bill.balance) };
    }));

    return res.json({
      patientsRegisteredToday: Number(patientsToday),
      appointmentsBookedToday: Number(apptToday),
      pendingBills: Number(pendingBills),
      paymentsReceivedToday: Number(paymentsToday) || 0,
      recentAppointments: enrichedAppt,
      recentBills: enrichedBills,
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/patient", async (req, res) => {
  try {
    if (!req.session.userId) return res.status(401).json({ message: "Not authenticated" });

    const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.userId, req.session.userId)).limit(1);
    if (!patient) return res.status(403).json({ message: "Not a patient" });

    const today = startOfToday();

    const upcoming = await db.select().from(appointmentsTable)
      .where(and(eq(appointmentsTable.patientId, patient.id), eq(appointmentsTable.status, "pending")))
      .orderBy(appointmentsTable.appointmentDate).limit(5);

    const history = await db.select().from(appointmentsTable)
      .where(eq(appointmentsTable.patientId, patient.id))
      .orderBy(appointmentsTable.appointmentDate).limit(10);

    const enrichAppt = async (appt: any) => {
      const doc = await db.select({ firstName: usersTable.firstName, lastName: usersTable.lastName, specialization: doctorsTable.specialization }).from(doctorsTable).innerJoin(usersTable, eq(doctorsTable.userId, usersTable.id)).where(eq(doctorsTable.id, appt.doctorId)).limit(1);
      return { ...appt, patientName: `${patient.firstName} ${patient.lastName}`, doctorName: doc[0] ? `Dr. ${doc[0].firstName} ${doc[0].lastName}` : "Unknown", specialization: doc[0]?.specialization || "" };
    };

    const [latestPresc] = await db.select().from(prescriptionsTable).where(eq(prescriptionsTable.patientId, patient.id)).orderBy(prescriptionsTable.createdAt).limit(1);

    const bills = await db.select().from(billsTable).where(eq(billsTable.patientId, patient.id)).orderBy(billsTable.createdAt).limit(10);

    const totalBalance = bills.reduce((acc, b) => acc + Number(b.balance), 0);
    const [{ count: totalBills }] = await db.select({ count: count() }).from(billsTable).where(eq(billsTable.patientId, patient.id));

    const enrichedBills = await Promise.all(bills.map(async (bill) => {
      const doc = await db.select({ firstName: usersTable.firstName, lastName: usersTable.lastName }).from(doctorsTable).innerJoin(usersTable, eq(doctorsTable.userId, usersTable.id)).where(eq(doctorsTable.id, bill.doctorId)).limit(1);
      return { ...bill, patientName: `${patient.firstName} ${patient.lastName}`, doctorName: doc[0] ? `Dr. ${doc[0].firstName} ${doc[0].lastName}` : "Unknown", consultationFee: Number(bill.consultationFee), medicineCharges: Number(bill.medicineCharges), testCharges: Number(bill.testCharges), additionalCharges: Number(bill.additionalCharges), totalAmount: Number(bill.totalAmount), amountPaid: Number(bill.amountPaid), balance: Number(bill.balance) };
    }));

    let enrichedPresc = null;
    if (latestPresc) {
      const doc = await db.select({ firstName: usersTable.firstName, lastName: usersTable.lastName }).from(doctorsTable).innerJoin(usersTable, eq(doctorsTable.userId, usersTable.id)).where(eq(doctorsTable.id, latestPresc.doctorId)).limit(1);
      enrichedPresc = { ...latestPresc, patientName: `${patient.firstName} ${patient.lastName}`, doctorName: doc[0] ? `Dr. ${doc[0].firstName} ${doc[0].lastName}` : "Unknown", medicines: Array.isArray(latestPresc.medicines) ? latestPresc.medicines : [] };
    }

    return res.json({
      upcomingAppointments: await Promise.all(upcoming.map(enrichAppt)),
      appointmentHistory: await Promise.all(history.map(enrichAppt)),
      latestPrescription: enrichedPresc,
      outstandingBalance: totalBalance,
      totalBills: Number(totalBills),
      recentBills: enrichedBills,
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
