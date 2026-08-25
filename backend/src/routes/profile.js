import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/authenticate.js";

const router = Router();

const PROFILE_FIELDS = ["name", "bio", "photoUrl", "phone", "linkedin", "github", "location"];

function pickProfileFields(user) {
  const out = { id: user.id, email: user.email, createdAt: user.createdAt };
  for (const f of PROFILE_FIELDS) out[f] = user[f];
  return out;
}

router.get("/", requireAuth, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!user) return res.status(404).json({ error: "User not found." });
    res.json({ profile: pickProfileFields(user) });
  } catch (err) {
    console.error("Get profile error:", err);
    res.status(500).json({ error: "Something went wrong." });
  }
});

router.patch("/", requireAuth, async (req, res) => {
  const data = {};
  for (const f of PROFILE_FIELDS) {
    if (f in req.body) data[f] = req.body[f];
  }

  if (data.name !== undefined && data.name.trim().length < 2) {
    return res.status(400).json({ error: "Validation failed", fields: { name: "Name must be at least 2 characters." } });
  }

  try {
    const user = await prisma.user.update({ where: { id: req.userId }, data });
    res.json({ profile: pickProfileFields(user) });
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ error: "Something went wrong." });
  }
});

export default router;