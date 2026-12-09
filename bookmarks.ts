import { Router } from "express";
import { db, bookmarksTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { insertBookmarkSchema } from "@workspace/db";

const router = Router();

router.get("/bookmarks", async (req, res) => {
  const bookmarks = await db
    .select()
    .from(bookmarksTable)
    .orderBy(bookmarksTable.createdAt);
  res.json(bookmarks.map(b => ({
    ...b,
    createdAt: b.createdAt.toISOString(),
  })));
});

router.post("/bookmarks", async (req, res) => {
  const parsed = insertBookmarkSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid bookmark data" });
    return;
  }
  const [bookmark] = await db
    .insert(bookmarksTable)
    .values(parsed.data)
    .returning();
  res.status(201).json({ ...bookmark, createdAt: bookmark.createdAt.toISOString() });
});

router.delete("/bookmarks/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  await db.delete(bookmarksTable).where(eq(bookmarksTable.id, id));
  res.status(204).send();
});

export default router;
