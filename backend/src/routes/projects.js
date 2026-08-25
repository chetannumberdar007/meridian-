import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/authenticate.js";

const router = Router();
router.use(requireAuth);

function parseTechStack(input) {
  if (Array.isArray(input)) return input.map((s) => String(s).trim()).filter(Boolean);
  if (typeof input === "string") return input.split(",").map((s) => s.trim()).filter(Boolean);
  return [];
}

router.get("/", async (req, res) => {
  const projects = await prisma.project.findMany({
    where: { userId: req.userId },
    orderBy: { createdAt: "desc" },
  });
  res.json({ projects });
});

router.post("/", async (req, res) => {
  const { title, description, techStack, link } = req.body ?? {};
  if (!title || title.trim().length < 2) {
    return res.status(400).json({ error: "Validation failed", fields: { title: "Title is required." } });
  }

  try {
    const project = await prisma.project.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        techStack: parseTechStack(techStack),
        link: link?.trim() || null,
        userId: req.userId,
      },
    });
    res.status(201).json({ project });
  } catch (err) {
    console.error("Create project error:", err);
    res.status(500).json({ error: "Something went wrong." });
  }
});

router.put("/:id", async (req, res) => {
  const { title, description, techStack, link } = req.body ?? {};
  if (!title || title.trim().length < 2) {
    return res.status(400).json({ error: "Validation failed", fields: { title: "Title is required." } });
  }

  try {
    const existing = await prisma.project.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.userId !== req.userId) {
      return res.status(404).json({ error: "Project not found." });
    }

    const project = await prisma.project.update({
      where: { id: req.params.id },
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        techStack: parseTechStack(techStack),
        link: link?.trim() || null,
      },
    });
    res.json({ project });
  } catch (err) {
    console.error("Update project error:", err);
    res.status(500).json({ error: "Something went wrong." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const existing = await prisma.project.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.userId !== req.userId) {
      return res.status(404).json({ error: "Project not found." });
    }
    await prisma.project.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    console.error("Delete project error:", err);
    res.status(500).json({ error: "Something went wrong." });
  }
});

export default router;