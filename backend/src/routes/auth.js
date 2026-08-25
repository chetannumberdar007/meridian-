import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";
import { validateRegister, validateLogin } from "../lib/validate.js";
import { requireAuth } from "../middleware/authenticate.js";

const router = Router();
const SALT_ROUNDS = 12;

function signToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

function toPublicUser(user) {
  return { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt };
}

// POST /api/auth/register
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body ?? {};

  const { valid, errors } = validateRegister({ name, email, password });
  if (!valid) {
    return res.status(400).json({ error: "Validation failed", fields: errors });
  }

  const normalizedEmail = email.trim().toLowerCase();

  try {
    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({
        error: "Validation failed",
        fields: { email: "An account with this email already exists." },
      });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await prisma.user.create({
      data: { name: name.trim(), email: normalizedEmail, passwordHash },
    });

    const token = signToken(user);
    return res.status(201).json({ token, user: toPublicUser(user) });
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  const { valid, errors } = validateLogin({ email, password });
  if (!valid) {
    return res.status(400).json({ error: "Validation failed", fields: errors });
  }

  const normalizedEmail = email.trim().toLowerCase();

  try {
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    // Same generic message whether the email is unknown or the password is
    // wrong — don't reveal which one it was.
    const invalidMsg = { error: "Incorrect email or password." };
    if (!user) return res.status(401).json(invalidMsg);

    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) return res.status(401).json(invalidMsg);

    const token = signToken(user);
    return res.json({ token, user: toPublicUser(user) });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
});

// GET /api/auth/me — lets the frontend recognize the authenticated user
// from a stored token (e.g. on page refresh).
router.get("/me", requireAuth, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!user) return res.status(404).json({ error: "User not found." });
    return res.json({ user: toPublicUser(user) });
  } catch (err) {
    console.error("Me error:", err);
    return res.status(500).json({ error: "Something went wrong." });
  }
});

export default router;
