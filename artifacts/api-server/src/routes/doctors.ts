import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable, doctorsTable } from "@workspace/db/schema";
import { eq, and, count, sql } from "drizzle-orm";

const router = Router();

async function getDoctorWithUser(doctorId: number) {
  const result = await db
    .select({
      id: doctorsTable.id,
      userId: doctorsTable.userId,
      phone: doctorsTable.phone,
      specialization: doctorsTable.specialization,
      qualification: doctorsTable.qualification,
      consultationFee: doctorsTable.consultationFee,
      availabilityStatus: doctorsTable.availabilityStatus,
      createdAt: doctorsTable.createdAt,
      firstName: usersTable.firstName,
      lastName: usersTable.lastName,
      email: usersTable.email,
      status: usersTable.status,
    })
    .from(doctorsTable)
    .innerJoin(usersTable, eq(doctorsTable.userId, usersTable.id))
    .where(eq(doctorsTable.id, doctorId))
    .limit(1);
  return result[0];
}

router.get("/", async (req, res) => {
  try {
    const { search, specialization, status, page = "1", limit = "20" } = req.query as Record<string, string>;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    if (specialization) conditions.push(sql`lower(${doctorsTable.specialization}) like ${`%${specialization.toLowerCase()}%`}`);
    if (status) conditions.push(eq(usersTable.status, status as any));
    if (search) {
      conditions.push(
        sql`(lower(${usersTable.firstName}) like ${`%${search.toLowerCase()}%`} OR lower(${usersTable.lastName}) like ${`%${search.toLowerCase()}%`} OR lower(${usersTable.email}) like ${`%${search.toLowerCase()}%`} OR lower(${doctorsTable.specialization}) like ${`%${search.toLowerCase()}%`})`
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const doctors = await db
      .select({
        id: doctorsTable.id,
        userId: doctorsTable.userId,
        phone: doctorsTable.phone,
        specialization: doctorsTable.specialization,
        qualification: doctorsTable.qualification,
        consultationFee: doctorsTable.consultationFee,
        availabilityStatus: doctorsTable.availabilityStatus,
        createdAt: doctorsTable.createdAt,
        firstName: usersTable.firstName,
        lastName: usersTable.lastName,
        email: usersTable.email,
        status: usersTable.status,
      })
      .from(doctorsTable)
      .innerJoin(usersTable, eq(doctorsTable.userId, usersTable.id))
      .where(whereClause)
      .limit(limitNum)
      .offset(offset)
      .orderBy(usersTable.firstName);

    const [{ count: total }] = await db
      .select({ count: count() })
      .from(doctorsTable)
      .innerJoin(usersTable, eq(doctorsTable.userId, usersTable.id))
      .where(whereClause);

    return res.json({
      doctors: doctors.map(d => ({
        ...d,
        consultationFee: Number(d.consultationFee),
      })),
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
    const { firstName, lastName, email, password, phone, specialization, qualification, consultationFee, availabilityStatus = "available" } = req.body;

    if (!firstName || !lastName || !email || !password || !phone || !specialization || !qualification || consultationFee === undefined) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase())).limit(1);
    if (existing) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await db.insert(usersTable).values({
      email: email.toLowerCase(),
      passwordHash,
      role: "doctor",
      firstName,
      lastName,
      status: "active",
    });
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase())).limit(1);
    if (!user) {
      throw new Error("Failed to create user");
    }

    await db.insert(doctorsTable).values({
      userId: user.id,
      phone,
      specialization,
      qualification,
      consultationFee: String(consultationFee),
      availabilityStatus,
    });

    const [doctor] = await db.select().from(doctorsTable).where(eq(doctorsTable.userId, user.id)).limit(1);
    if (!doctor) {
      throw new Error("Failed to create doctor");
    }

    const doc = await getDoctorWithUser(doctor.id);
    return res.status(201).json({ ...doc, consultationFee: Number(doc.consultationFee) });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const doc = await getDoctorWithUser(id);
    if (!doc) return res.status(404).json({ message: "Doctor not found" });
    return res.json({ ...doc, consultationFee: Number(doc.consultationFee) });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { firstName, lastName, phone, specialization, qualification, consultationFee, availabilityStatus, status } = req.body;

    const [existingDoc] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, id)).limit(1);
    if (!existingDoc) return res.status(404).json({ message: "Doctor not found" });

    const doctorUpdates: Record<string, any> = { updatedAt: new Date() };
    if (phone) doctorUpdates.phone = phone;
    if (specialization) doctorUpdates.specialization = specialization;
    if (qualification) doctorUpdates.qualification = qualification;
    if (consultationFee !== undefined) doctorUpdates.consultationFee = String(consultationFee);
    if (availabilityStatus) doctorUpdates.availabilityStatus = availabilityStatus;

    const userUpdates: Record<string, any> = { updatedAt: new Date() };
    if (firstName) userUpdates.firstName = firstName;
    if (lastName) userUpdates.lastName = lastName;
    if (status) userUpdates.status = status;

    await db.update(doctorsTable).set(doctorUpdates).where(eq(doctorsTable.id, id));
    await db.update(usersTable).set(userUpdates).where(eq(usersTable.id, existingDoc.userId));

    const doc = await getDoctorWithUser(id);
    return res.json({ ...doc, consultationFee: Number(doc.consultationFee) });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [doc] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, id)).limit(1);
    if (!doc) return res.status(404).json({ message: "Doctor not found" });
    await db.delete(doctorsTable).where(eq(doctorsTable.id, id));
    await db.delete(usersTable).where(eq(usersTable.id, doc.userId));
    return res.json({ message: "Doctor deleted" });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
