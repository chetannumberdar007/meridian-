import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/authenticate.js";

const router = Router();
router.use(requireAuth);

function validate({ name, category }) {
  const errors = {};
  if (!name || name.trim().length < 1) errors.name = "Skill name is required.";
  if (!category || category.trim().length < 1) errors.category = "Category is required.";
  return errors;
}

router.get("/", async (req, res) => {
  const skills = await prisma.skill.findMany({
    where: { userId: req.userId },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });
  res.json({ skills });
});

router.post("/", async (req, res) => {
  const { name, category, level } = req.body ?? {};
  const errors = validate({ name, category });
  if (Object.keys(errors).length) return res.status(400).json({ error: "Validation failed", fields: errors });

  try {
    const skill = await prisma.skill.create({
      data: { name: name.trim(), category: category.trim(), level: level ? Number(level) : null, userId: req.userId },
    });
    res.status(201).json({ skill });
  } catch (err) {
    console.error("Create skill error:", err);
    res.status(500).json({ error: "Something went wrong." });
  }
});

router.put("/:id", async (req, res) => {
  const { name, category, level } = req.body ?? {};
  const errors = validate({ name, category });
  if (Object.keys(errors).length) return res.status(400).json({ error: "Validation failed", fields: errors });

  try {
    const existing = await prisma.skill.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.userId !== req.userId) return res.status(404).json({ error: "Skill not found." });

    const skill = await prisma.skill.update({
      where: { id: req.params.id },
      data: { name: name.trim(), category: category.trim(), level: level ? Number(level) : null },
    });
    res.json({ skill });
  } catch (err) {
    console.error("Update skill error:", err);
    res.status(500).json({ error: "Something went wrong." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const existing = await prisma.skill.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.userId !== req.userId) return res.status(404).json({ error: "Skill not found." });
    await prisma.skill.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    console.error("Delete skill error:", err);
    res.status(500).json({ error: "Something went wrong." });
  }
});

export default router;