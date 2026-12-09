import { Router } from "express";
import { db, historyTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import { insertHistorySchema } from "@workspace/db";

const router = Router();

router.get("/history", async (req, res) => {
  const limit = parseInt((req.query.limit as string) ?? "50", 10) || 50;
  const entries = await db
    .select()
    .from(historyTable)
    .orderBy(desc(historyTable.visitedAt))
    .limit(limit);
  res.json(entries.map(e => ({
    ...e,
    visitedAt: e.visitedAt.toISOString(),
  })));
});

router.post("/history", async (req, res) => {
  const parsed = insertHistorySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid history data" });
    return;
  }
  const [entry] = await db
    .insert(historyTable)
    .values(parsed.data)
    .returning();
  res.status(201).json({ ...entry, visitedAt: entry.visitedAt.toISOString() });
});

router.delete("/history/clear", async (req, res) => {
  await db.delete(historyTable);
  res.status(204).send();
});

export default router;
