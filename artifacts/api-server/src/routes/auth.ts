import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable, doctorsTable, patientsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router = Router();

declare module "express-session" {
  interface SessionData {
    userId: number;
  }
}

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase())).limit(1);

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (user.status === "inactive") {
      return res.status(401).json({ message: "Account is inactive. Contact admin." });
    }

    req.session.userId = user.id;

    let doctorId: number | null = null;
    let patientId: number | null = null;

    if (user.role === "doctor") {
      const [doc] = await db.select().from(doctorsTable).where(eq(doctorsTable.userId, user.id)).limit(1);
      doctorId = doc?.id ?? null;
    }
    if (user.role === "patient") {
      const [pat] = await db.select().from(patientsTable).where(eq(patientsTable.userId, user.id)).limit(1);
      patientId = pat?.id ?? null;
    }

    return res.json({
      message: "Login successful",
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        status: user.status,
        createdAt: user.createdAt,
        doctorId,
        patientId,
      },
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.post("/register", async (req, res) => {
  try {
    const { firstName, lastName, email, password, phone, gender, dateOfBirth, address, bloodGroup, emergencyContact } = req.body;

    if (!firstName || !lastName || !email || !password || !phone || !gender || !dateOfBirth) {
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
      role: "patient",
      firstName,
      lastName,
      status: "active",
    });

    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase())).limit(1);
    if (!user) {
      throw new Error("Failed to create user");
    }

    await db.insert(patientsTable).values({
      userId: user.id,
      firstName,
      lastName,
      email: email.toLowerCase(),
      phone,
      gender,
      dateOfBirth,
      address: address || null,
      emergencyContact: emergencyContact || null,
      bloodGroup: bloodGroup || null,
      status: "active",
    });

    const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.userId, user.id)).limit(1);
    if (!patient) {
      throw new Error("Failed to create patient");
    }

    req.session.userId = user.id;

    return res.status(201).json({
      message: "Registration successful",
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        status: user.status,
        createdAt: user.createdAt,
        doctorId: null,
        patientId: patient.id,
      },
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ message: "Logged out" });
  });
});

router.get("/me", async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.session.userId)).limit(1);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    let doctorId: number | null = null;
    let patientId: number | null = null;

    if (user.role === "doctor") {
      const [doc] = await db.select().from(doctorsTable).where(eq(doctorsTable.userId, user.id)).limit(1);
      doctorId = doc?.id ?? null;
    }
    if (user.role === "patient") {
      const [pat] = await db.select().from(patientsTable).where(eq(patientsTable.userId, user.id)).limit(1);
      patientId = pat?.id ?? null;
    }

    return res.json({
      id: user.id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      status: user.status,
      createdAt: user.createdAt,
      doctorId,
      patientId,
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
