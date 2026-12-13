import bcrypt from "bcryptjs";
import { z } from "zod";
import { env } from "../config/env.js";
import { conflict, HttpError, notFound } from "../lib/http-error.js";
import { signToken } from "../lib/token.js";
import { User } from "../models/user.model.js";

const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address"));

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[a-z]/, "Password needs a lowercase letter")
    .regex(/[A-Z]/, "Password needs an uppercase letter")
    .regex(/\d/, "Password needs a number"),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
});

const toPublicUser = (user) => ({ id: String(user._id), name: user.name, email: user.email });

const issueSession = (user) => ({
  success: true,
  token: signToken({ id: String(user._id), role: "user" }),
  user: toPublicUser(user),
});

export const register = async (req, res) => {
  const { name, email: address, password } = req.body;
  if (await User.exists({ email: address })) {
    throw conflict("An account with this email already exists");
  }
  const user = await User.create({ name, email: address, password: await bcrypt.hash(password, 12) });
  res.status(201).json({ ...issueSession(user), message: "Account created" });
};

export const login = async (req, res) => {
  const { email: address, password } = req.body;
  const user = await User.findOne({ email: address }).select("+password");
  // Same message for unknown email and wrong password, so accounts can't be enumerated
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new HttpError(401, "Email or password is incorrect");
  }
  res.json({ ...issueSession(user), message: `Welcome back, ${user.name.split(" ")[0]}` });
};

export const me = async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) throw notFound("Account not found");
  res.json({ success: true, user: toPublicUser(user) });
};

export const adminLogin = async (req, res) => {
  const { email: address, password } = req.body;
  const configured = env.ADMIN_EMAIL && env.ADMIN_PASSWORD;
  if (!configured || address !== env.ADMIN_EMAIL.toLowerCase() || password !== env.ADMIN_PASSWORD) {
    throw new HttpError(401, "Email or password is incorrect");
  }
  res.json({
    success: true,
    token: signToken({ role: "admin", email: env.ADMIN_EMAIL }),
    message: "Signed in as admin",
  });
};
