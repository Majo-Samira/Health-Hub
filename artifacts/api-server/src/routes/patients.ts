import { Router } from "express";
import { db } from "@workspace/db";
import { patientsTable } from "@workspace/db/schema";
import { eq, and, count, sql, desc } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { search, page = "1", limit = "20" } = req.query as Record<string, string>;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    if (search) {
      conditions.push(
        sql`(lower(${patientsTable.firstName}) like ${`%${search.toLowerCase()}%`} OR lower(${patientsTable.lastName}) like ${`%${search.toLowerCase()}%`} OR lower(${patientsTable.email}) like ${`%${search.toLowerCase()}%`} OR lower(${patientsTable.phone}) like ${`%${search.toLowerCase()}%`})`
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const patients = await db.select().from(patientsTable).where(whereClause).limit(limitNum).offset(offset).orderBy(patientsTable.createdAt);
    const [{ count: total }] = await db.select({ count: count() }).from(patientsTable).where(whereClause);

    return res.json({
      patients: patients.map(p => ({
        ...p,
        dateOfBirth: p.dateOfBirth,
        registrationDate: p.registrationDate,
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
    const { firstName, lastName, email, phone, gender, dateOfBirth, address, emergencyContact, bloodGroup } = req.body;
    if (!firstName || !lastName || !email || !phone || !gender || !dateOfBirth) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    await db.insert(patientsTable).values({
      firstName, lastName, email: email.toLowerCase(), phone, gender, dateOfBirth,
      address: address || null, emergencyContact: emergencyContact || null, bloodGroup: bloodGroup || null,
      status: "active",
    });

    const [patient] = await db.select().from(patientsTable)
      .where(eq(patientsTable.email, email.toLowerCase()))
      .orderBy(desc(patientsTable.id))
      .limit(1);
    if (!patient) {
      throw new Error("Failed to create patient");
    }

    return res.status(201).json(patient);
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, id)).limit(1);
    if (!patient) return res.status(404).json({ message: "Patient not found" });
    return res.json(patient);
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { firstName, lastName, phone, gender, dateOfBirth, address, emergencyContact, bloodGroup, status } = req.body;

    const updates: Record<string, any> = { updatedAt: new Date() };
    if (firstName) updates.firstName = firstName;
    if (lastName) updates.lastName = lastName;
    if (phone) updates.phone = phone;
    if (gender) updates.gender = gender;
    if (dateOfBirth) updates.dateOfBirth = dateOfBirth;
    if (address !== undefined) updates.address = address;
    if (emergencyContact !== undefined) updates.emergencyContact = emergencyContact;
    if (bloodGroup !== undefined) updates.bloodGroup = bloodGroup;
    if (status) updates.status = status;

    await db.update(patientsTable).set(updates).where(eq(patientsTable.id, id));
    const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, id)).limit(1);
    if (!patient) return res.status(404).json({ message: "Patient not found" });
    return res.json(patient);
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(patientsTable).where(eq(patientsTable.id, id));
    return res.json({ message: "Patient deleted" });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
