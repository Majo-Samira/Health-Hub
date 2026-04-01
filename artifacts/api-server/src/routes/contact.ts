import { Router } from "express";
import { db } from "@workspace/db";
import { contactMessagesTable } from "@workspace/db/schema";
import { eq, count } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { page = "1", limit = "20" } = req.query as Record<string, string>;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    const messages = await db.select().from(contactMessagesTable).limit(limitNum).offset(offset).orderBy(contactMessagesTable.createdAt);
    const [{ count: total }] = await db.select({ count: count() }).from(contactMessagesTable);

    return res.json({ messages, total: Number(total), page: pageNum, limit: limitNum });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: "All fields required" });
    }
    await db.insert(contactMessagesTable).values({ name, email, subject, message });
    return res.status(201).json({ message: "Message submitted successfully" });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(contactMessagesTable).where(eq(contactMessagesTable.id, id));
    return res.json({ message: "Message deleted" });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
