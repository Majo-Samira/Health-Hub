import { db } from "@workspace/db";
import {
  usersTable,
  doctorsTable,
  patientsTable,
  appointmentsTable,
  prescriptionsTable,
  billsTable,
  contactMessagesTable,
  specializationsTable,
} from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("Seeding database...");

  // Specializations
  const specializationData = [
    { name: "Cardiology", description: "Heart and cardiovascular system" },
    { name: "Neurology", description: "Brain and nervous system" },
    { name: "Orthopedics", description: "Bones, joints and muscles" },
    { name: "Pediatrics", description: "Children's health" },
    { name: "Dermatology", description: "Skin conditions" },
    { name: "Oncology", description: "Cancer treatment" },
    { name: "General Medicine", description: "General health care" },
    { name: "ENT", description: "Ear, nose and throat" },
  ];

  let insertedSpecializations = 0;
  for (const spec of specializationData) {
    const [existing] = await db.select().from(specializationsTable).where(eq(specializationsTable.name, spec.name)).limit(1);
    if (!existing) {
      await db.insert(specializationsTable).values(spec);
      insertedSpecializations += 1;
    }
  }
  console.log(`Inserted ${insertedSpecializations} specializations`);

  const hash = async (pw: string) => bcrypt.hash(pw, 10);

  // Admin
  const [existingAdmin] = await db.select().from(usersTable).where(eq(usersTable.email, "admin@medicore.com")).limit(1);
  if (!existingAdmin) {
    await db.insert(usersTable).values({
      email: "admin@medicore.com",
      passwordHash: await hash("admin123"),
      role: "admin",
      firstName: "Admin",
      lastName: "User",
      status: "active",
    });
  }

  // Doctors
  const doctorData = [
    { first: "James", last: "Wilson", email: "dr.wilson@medicore.com", spec: "Cardiology", qual: "MD, FACC", fee: 200, phone: "+1-555-0101" },
    { first: "Sarah", last: "Chen", email: "dr.chen@medicore.com", spec: "Neurology", qual: "MD, PhD", fee: 250, phone: "+1-555-0102" },
    { first: "Michael", last: "Rodriguez", email: "dr.rodriguez@medicore.com", spec: "Orthopedics", qual: "MD, FAAOS", fee: 180, phone: "+1-555-0103" },
    { first: "Emily", last: "Thompson", email: "dr.thompson@medicore.com", spec: "Pediatrics", qual: "MD, FAAP", fee: 150, phone: "+1-555-0104" },
    { first: "David", last: "Patel", email: "dr.patel@medicore.com", spec: "General Medicine", qual: "MD, MBBS", fee: 120, phone: "+1-555-0105" },
  ];

  const createdDoctors: { id: number; userId: number }[] = [];

  for (const d of doctorData) {
    const existingUsers = await db.select().from(usersTable).where(eq(usersTable.email, d.email)).limit(1);
    let user = existingUsers[0];
    if (!user) {
      await db.insert(usersTable).values({
        email: d.email,
        passwordHash: await hash("doctor123"),
        role: "doctor",
        firstName: d.first,
        lastName: d.last,
        status: "active",
      });
      const [newUser] = await db.select().from(usersTable).where(eq(usersTable.email, d.email)).limit(1);
      if (!newUser) {
        throw new Error(`Failed to create doctor user for ${d.email}`);
      }
      user = newUser;
    }

    const existingDocs = await db.select().from(doctorsTable).where(eq(doctorsTable.userId, user.id)).limit(1);
    if (existingDocs.length === 0) {
      await db.insert(doctorsTable).values({
        userId: user.id,
        phone: d.phone,
        specialization: d.spec,
        qualification: d.qual,
        consultationFee: String(d.fee),
        availabilityStatus: "available",
      });
      const [doc] = await db.select().from(doctorsTable).where(eq(doctorsTable.userId, user.id)).limit(1);
      if (!doc) {
        throw new Error(`Failed to create doctor profile for ${d.email}`);
      }
      createdDoctors.push({ id: doc.id, userId: user.id });
    } else {
      createdDoctors.push({ id: existingDocs[0].id, userId: user.id });
    }
  }
  console.log(`Seeded ${createdDoctors.length} doctors`);

  // Receptionist
  const [existingReceptionist] = await db.select().from(usersTable).where(eq(usersTable.email, "receptionist@medicore.com")).limit(1);
  if (!existingReceptionist) {
    await db.insert(usersTable).values({
      email: "receptionist@medicore.com",
      passwordHash: await hash("recep123"),
      role: "receptionist",
      firstName: "Lisa",
      lastName: "Brown",
      status: "active",
    });
  }

  // Patients
  const patientData = [
    { first: "John", last: "Doe", email: "john.doe@email.com", phone: "+1-555-1001", gender: "male" as const, dob: "1985-03-15", blood: "A+", address: "123 Main St, New York, NY" },
    { first: "Jane", last: "Smith", email: "jane.smith@email.com", phone: "+1-555-1002", gender: "female" as const, dob: "1990-07-22", blood: "O-", address: "456 Oak Ave, Los Angeles, CA" },
    { first: "Robert", last: "Johnson", email: "robert.j@email.com", phone: "+1-555-1003", gender: "male" as const, dob: "1978-11-08", blood: "B+", address: "789 Pine Rd, Chicago, IL" },
    { first: "Maria", last: "Garcia", email: "maria.garcia@email.com", phone: "+1-555-1004", gender: "female" as const, dob: "1995-02-28", blood: "AB+", address: "321 Elm St, Houston, TX" },
    { first: "William", last: "Lee", email: "william.lee@email.com", phone: "+1-555-1005", gender: "male" as const, dob: "1965-09-12", blood: "A-", address: "654 Maple Dr, Phoenix, AZ" },
  ];

  const createdPatients: { id: number }[] = [];

  for (const p of patientData) {
    const existingUsers = await db.select().from(usersTable).where(eq(usersTable.email, p.email)).limit(1);
    let userId: number;
    if (existingUsers.length === 0) {
      await db.insert(usersTable).values({
        email: p.email,
        passwordHash: await hash("patient123"),
        role: "patient",
        firstName: p.first,
        lastName: p.last,
        status: "active",
      });
      const [newUser] = await db.select().from(usersTable).where(eq(usersTable.email, p.email)).limit(1);
      if (!newUser) {
        throw new Error(`Failed to create patient user for ${p.email}`);
      }
      userId = newUser.id;
    } else {
      userId = existingUsers[0].id;
    }

    const existingPats = await db.select().from(patientsTable).where(eq(patientsTable.email, p.email)).limit(1);
    if (existingPats.length === 0) {
      await db.insert(patientsTable).values({
        userId,
        firstName: p.first,
        lastName: p.last,
        email: p.email,
        phone: p.phone,
        gender: p.gender,
        dateOfBirth: new Date(`${p.dob}T00:00:00`),
        address: p.address,
        bloodGroup: p.blood,
        emergencyContact: "+1-555-9999",
        status: "active",
      });
      const [pat] = await db.select().from(patientsTable).where(eq(patientsTable.email, p.email)).limit(1);
      if (!pat) {
        throw new Error(`Failed to create patient profile for ${p.email}`);
      }
      createdPatients.push({ id: pat.id });
    } else {
      createdPatients.push({ id: existingPats[0].id });
    }
  }
  console.log(`Seeded ${createdPatients.length} patients`);

  // Appointments
  const today = new Date();
  const appointmentSeeds = [
    { patientIdx: 0, doctorIdx: 0, daysOffset: 1, time: "09:00", reason: "Chest pain and shortness of breath", status: "pending" as const },
    { patientIdx: 1, doctorIdx: 1, daysOffset: 2, time: "10:30", reason: "Persistent headaches for 2 weeks", status: "approved" as const },
    { patientIdx: 2, doctorIdx: 2, daysOffset: -1, time: "14:00", reason: "Knee pain after sports injury", status: "completed" as const },
    { patientIdx: 3, doctorIdx: 3, daysOffset: 3, time: "11:00", reason: "Child vaccination and checkup", status: "pending" as const },
    { patientIdx: 4, doctorIdx: 4, daysOffset: -3, time: "15:30", reason: "Annual health checkup", status: "completed" as const },
    { patientIdx: 0, doctorIdx: 4, daysOffset: -7, time: "09:30", reason: "Follow-up visit", status: "completed" as const },
    { patientIdx: 1, doctorIdx: 0, daysOffset: 5, time: "16:00", reason: "Palpitations and dizziness", status: "pending" as const },
    { patientIdx: 2, doctorIdx: 1, daysOffset: -2, time: "13:00", reason: "Memory issues", status: "rejected" as const },
  ];

  const createdAppointments: { id: number; patientId: number; doctorId: number; status: string }[] = [];
  for (const a of appointmentSeeds) {
    if (a.patientIdx < createdPatients.length && a.doctorIdx < createdDoctors.length) {
      const apptDate = new Date(today);
      apptDate.setDate(apptDate.getDate() + a.daysOffset);
      const appointmentDate = new Date(`${apptDate.toISOString().split("T")[0]}T00:00:00`);
      await db.insert(appointmentsTable).values({
        patientId: createdPatients[a.patientIdx].id,
        doctorId: createdDoctors[a.doctorIdx].id,
        appointmentDate,
        appointmentTime: a.time,
        reason: a.reason,
        status: a.status,
      });
      const [appt] = await db.select().from(appointmentsTable).where(and(
        eq(appointmentsTable.patientId, createdPatients[a.patientIdx].id),
        eq(appointmentsTable.doctorId, createdDoctors[a.doctorIdx].id),
        eq(appointmentsTable.appointmentDate, appointmentDate),
        eq(appointmentsTable.appointmentTime, a.time),
      )).orderBy(desc(appointmentsTable.id)).limit(1);
      if (!appt) {
        throw new Error(`Failed to create appointment for patient ${createdPatients[a.patientIdx].id}`);
      }
      createdAppointments.push({ id: appt.id, patientId: appt.patientId, doctorId: appt.doctorId, status: appt.status });
    }
  }
  console.log(`Seeded ${createdAppointments.length} appointments`);

  // Prescriptions for completed appointments
  const completedAppts = createdAppointments.filter(a => a.status === "completed");
  for (const appt of completedAppts.slice(0, 3)) {
    await db.insert(prescriptionsTable).values({
      appointmentId: appt.id,
      patientId: appt.patientId,
      doctorId: appt.doctorId,
      diagnosis: "General checkup - Normal findings",
      symptoms: "Fatigue, mild headache",
      medicines: [
        { name: "Vitamin D3", dosage: "1000 IU", frequency: "Once daily", duration: "3 months" },
        { name: "Omega 3", dosage: "500mg", frequency: "Twice daily", duration: "1 month" },
      ],
      additionalNotes: "Maintain healthy diet and exercise regularly.",
      prescriptionDate: new Date(),
    });
  }
  console.log("Seeded prescriptions");

  // Bills for completed appointments
  for (const appt of completedAppts.slice(0, 3)) {
    const docs = await db.select().from(doctorsTable).where(eq(doctorsTable.id, appt.doctorId)).limit(1);
    const fee = Number(docs[0]?.consultationFee || 150);
    const total = fee + 50;
    const prefix = "RCP";
    const ts = Date.now().toString().slice(-8);
    const rnd = Math.floor(Math.random() * 1000).toString().padStart(3, "0");
    await db.insert(billsTable).values({
      receiptNumber: `${prefix}-${ts}-${rnd}`,
      appointmentId: appt.id,
      patientId: appt.patientId,
      doctorId: appt.doctorId,
      consultationFee: String(fee),
      medicineCharges: "50",
      testCharges: "0",
      additionalCharges: "0",
      totalAmount: String(total),
      amountPaid: String(total),
      balance: "0",
      paymentStatus: "paid",
      paymentDate: new Date(),
      paymentMethod: "cash",
    });
  }
  console.log("Seeded bills");

  // Contact messages
  const contactMessageData = [
    { name: "Alice Brown", email: "alice@email.com", subject: "Appointment Inquiry", message: "I would like to know about appointment availability for cardiology." },
    { name: "Bob Wilson", email: "bob@email.com", subject: "Billing Question", message: "I have a question about my last bill receipt." },
    { name: "Carol Davis", email: "carol@email.com", subject: "Service Feedback", message: "Excellent service from Dr. Thompson! Very professional and caring." },
  ];
  for (const message of contactMessageData) {
    const [existing] = await db.select().from(contactMessagesTable)
      .where(eq(contactMessagesTable.email, message.email))
      .limit(1);
    if (!existing) {
      await db.insert(contactMessagesTable).values(message);
    }
  }
  console.log("Seeded contact messages");

  console.log("\n✅ Seed complete!");
  console.log("\nDemo accounts:");
  console.log("  Admin:        admin@medicore.com / admin123");
  console.log("  Doctor:       dr.wilson@medicore.com / doctor123");
  console.log("  Receptionist: receptionist@medicore.com / recep123");
  console.log("  Patient:      john.doe@email.com / patient123");

  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
