import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/authenticate.js";

const router = Router();
router.use(requireAuth);

function validate({ institution, degree, startYear }) {
  const errors = {};
  if (!institution || institution.trim().length < 2) errors.institution = "Institution is required.";
  if (!degree || degree.trim().length < 2) errors.degree = "Degree is required.";
  const year = Number(startYear);
  if (!startYear || Number.isNaN(year) || year < 1950 || year > 2100) {
    errors.startYear = "Enter a valid start year.";
  }
  return errors;
}

router.get("/", async (req, res) => {
  const education = await prisma.education.findMany({
    where: { userId: req.userId },
    orderBy: { startYear: "desc" },
  });
  res.json({ education });
});

router.post("/", async (req, res) => {
  const { institution, degree, branch, startYear, endYear, score } = req.body ?? {};
  const errors = validate({ institution, degree, startYear });
  if (Object.keys(errors).length) return res.status(400).json({ error: "Validation failed", fields: errors });

  try {
    const record = await prisma.education.create({
      data: {
        institution: institution.trim(),
        degree: degree.trim(),
        branch: branch?.trim() || null,
        startYear: Number(startYear),
        endYear: endYear ? Number(endYear) : null,
        score: score?.trim() || null,
        userId: req.userId,
      },
    });
    res.status(201).json({ education: record });
  } catch (err) {
    console.error("Create education error:", err);
    res.status(500).json({ error: "Something went wrong." });
  }
});

router.put("/:id", async (req, res) => {
  const { institution, degree, branch, startYear, endYear, score } = req.body ?? {};
  const errors = validate({ institution, degree, startYear });
  if (Object.keys(errors).length) return res.status(400).json({ error: "Validation failed", fields: errors });

  try {
    const existing = await prisma.education.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.userId !== req.userId) return res.status(404).json({ error: "Record not found." });

    const record = await prisma.education.update({
      where: { id: req.params.id },
      data: {
        institution: institution.trim(),
        degree: degree.trim(),
        branch: branch?.trim() || null,
        startYear: Number(startYear),
        endYear: endYear ? Number(endYear) : null,
        score: score?.trim() || null,
      },
    });
    res.json({ education: record });
  } catch (err) {
    console.error("Update education error:", err);
    res.status(500).json({ error: "Something went wrong." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const existing = await prisma.education.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.userId !== req.userId) return res.status(404).json({ error: "Record not found." });
    await prisma.education.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    console.error("Delete education error:", err);
    res.status(500).json({ error: "Something went wrong." });
  }
});

export default router;