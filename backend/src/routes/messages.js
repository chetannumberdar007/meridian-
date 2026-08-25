import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/authenticate.js";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const messages = await prisma.message.findMany({
    where: { userId: req.userId },
    orderBy: { createdAt: "desc" },
  });
  res.json({ messages });
});

router.post("/:recipientEmail", async (req, res) => {
  const { name, email, message } = req.body ?? {};
  const errors = {};
  if (!name || name.trim().length < 2) errors.name = "Name is required.";
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = "Enter a valid email.";
  if (!message || message.trim().length < 1) errors.message = "Message can't be empty.";
  if (Object.keys(errors).length) return res.status(400).json({ error: "Validation failed", fields: errors });

  try {
    const recipient = await prisma.user.findUnique({
      where: { email: req.params.recipientEmail.trim().toLowerCase() },
    });
    if (!recipient) return res.status(404).json({ error: "Recipient not found." });

    const saved = await prisma.message.create({
      data: { name: name.trim(), email: email.trim(), message: message.trim(), userId: recipient.id },
    });
    res.status(201).json({ message: saved });
  } catch (err) {
    console.error("Create message error:", err);
    res.status(500).json({ error: "Something went wrong." });
  }
});

router.patch("/:id/read", requireAuth, async (req, res) => {
  try {
    const existing = await prisma.message.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.userId !== req.userId) return res.status(404).json({ error: "Message not found." });
    const updated = await prisma.message.update({ where: { id: req.params.id }, data: { read: true } });
    res.json({ message: updated });
  } catch (err) {
    console.error("Mark read error:", err);
    res.status(500).json({ error: "Something went wrong." });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const existing = await prisma.message.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.userId !== req.userId) return res.status(404).json({ error: "Message not found." });
    await prisma.message.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    console.error("Delete message error:", err);
    res.status(500).json({ error: "Something went wrong." });
  }
});

export default router;