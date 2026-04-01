import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable, doctorsTable, patientsTable } from "@workspace/db/schema";
import { eq, and, count, sql } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { role, search, page = "1", limit = "20" } = req.query as Record<string, string>;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    if (role) conditions.push(eq(usersTable.role, role as any));
    if (search) {
      conditions.push(
        sql`(lower(${usersTable.firstName}) like ${`%${search.toLowerCase()}%`} OR lower(${usersTable.lastName}) like ${`%${search.toLowerCase()}%`} OR lower(${usersTable.email}) like ${`%${search.toLowerCase()}%`})`
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const users = await db.select().from(usersTable).where(whereClause).limit(limitNum).offset(offset).orderBy(usersTable.createdAt);
    const [{ count: total }] = await db.select({ count: count() }).from(usersTable).where(whereClause);

    return res.json({
      users: users.map(u => ({
        id: u.id, email: u.email, role: u.role,
        firstName: u.firstName, lastName: u.lastName,
        status: u.status, createdAt: u.createdAt,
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
    const { firstName, lastName, email, password, role = "receptionist" } = req.body;
    if (!firstName || !lastName || !email || !password) {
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
      role,
      firstName,
      lastName,
      status: "active",
    });
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase())).limit(1);
    if (!user) {
      throw new Error("Failed to create user");
    }
    return res.status(201).json({
      id: user.id, email: user.email, role: user.role,
      firstName: user.firstName, lastName: user.lastName,
      status: user.status, createdAt: user.createdAt,
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json({
      id: user.id, email: user.email, role: user.role,
      firstName: user.firstName, lastName: user.lastName,
      status: user.status, createdAt: user.createdAt,
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { firstName, lastName, status } = req.body;
    const updates: Record<string, any> = { updatedAt: new Date() };
    if (firstName) updates.firstName = firstName;
    if (lastName) updates.lastName = lastName;
    if (status) updates.status = status;
    await db.update(usersTable).set(updates).where(eq(usersTable.id, id));
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json({
      id: user.id, email: user.email, role: user.role,
      firstName: user.firstName, lastName: user.lastName,
      status: user.status, createdAt: user.createdAt,
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(usersTable).where(eq(usersTable.id, id));
    return res.json({ message: "User deleted" });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
