import { Router } from "express";
import { db } from "@workspace/db";
import { specializationsTable } from "@workspace/db/schema";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const specializations = await db.select().from(specializationsTable).orderBy(specializationsTable.name);
    return res.json({ specializations });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
