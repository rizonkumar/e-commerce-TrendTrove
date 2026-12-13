import { Router } from "express";
import {
  adminLogin,
  login,
  loginSchema,
  me,
  register,
  registerSchema,
} from "../controllers/user.controller.js";
import { requireUser } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";

export const userRouter = Router()
  .post("/register", validateBody(registerSchema), register)
  .post("/login", validateBody(loginSchema), login)
  .post("/admin", validateBody(loginSchema), adminLogin)
  .get("/me", requireUser, me);
