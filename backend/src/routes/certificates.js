import { Router } from "express";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/authenticate.js";

const router = Router();
router.use(requireAuth);

const UPLOAD_DIR = path.resolve("uploads", "certificates");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = [".pdf", ".png", ".jpg", ".jpeg"];
    cb(null, allowed.includes(path.extname(file.originalname).toLowerCase()));
  },
});

function validate({ name, organization }) {
  const errors = {};
  if (!name || name.trim().length < 2) errors.name = "Certificate name is required.";
  if (!organization || organization.trim().length < 2) errors.organization = "Issuing organization is required.";
  return errors;
}

router.get("/", async (req, res) => {
  const certificates = await prisma.certificate.findMany({
    where: { userId: req.userId },
    orderBy: { createdAt: "desc" },
  });
  res.json({ certificates });
});

router.post("/", upload.single("file"), async (req, res) => {
  const { name, organization, issuedOn, credentialUrl } = req.body ?? {};
  const errors = validate({ name, organization });
  if (Object.keys(errors).length) return res.status(400).json({ error: "Validation failed", fields: errors });

  try {
    const certificate = await prisma.certificate.create({
      data: {
        name: name.trim(),
        organization: organization.trim(),
        issuedOn: issuedOn ? new Date(issuedOn) : null,
        credentialUrl: credentialUrl?.trim() || null,
        fileUrl: req.file ? `/uploads/certificates/${req.file.filename}` : null,
        userId: req.userId,
      },
    });
    res.status(201).json({ certificate });
  } catch (err) {
    console.error("Create certificate error:", err);
    res.status(500).json({ error: "Something went wrong." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const existing = await prisma.certificate.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.userId !== req.userId) return res.status(404).json({ error: "Certificate not found." });

    if (existing.fileUrl) {
      const filePath = path.resolve("." + existing.fileUrl);
      fs.unlink(filePath, () => {});
    }

    await prisma.certificate.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    console.error("Delete certificate error:", err);
    res.status(500).json({ error: "Something went wrong." });
  }
});

export default router;