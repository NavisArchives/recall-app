import { Router } from "express";
import { env } from "../config/env.js";

export const adminRouter = Router();

adminRouter.post("/login", (req, res) => {
  const { password } = req.body;
  res.json({ valid: password === env.adminPassword });
});
