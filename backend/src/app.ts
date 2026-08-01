import express, { type ErrorRequestHandler } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import multer from "multer";

import { env } from "./config/env.js";
import { authorsRouter } from "./routes/authors.js";
import { channelsRouter } from "./routes/channels.js";
import { mediaFilesRouter } from "./routes/mediaFiles.js";
import { stepsRouter } from "./routes/steps.js";
import { adminRouter } from "./routes/admin.js";

const uploadErrorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Fichier trop volumineux (50 Mo maximum)."
        : "Téléversement refusé.";
    return res.status(413).json({ error: message });
  }

  if (err) {
    console.error("[error] Unhandled", err);
    return res.status(500).json({ error: "Une erreur interne est survenue." });
  }

  next();
};

export function createApp() {
  const app = express();

  app.use(helmet());
  // Credentials are required so the browser sends the httpOnly session cookie.
  app.use(cors({ origin: env.frontendOrigin, credentials: true }));
  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());

  app.use(
    rateLimit({
      windowMs: 60 * 1000,
      limit: 300,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  app.get("/health", (_req, res) => res.json({ ok: true }));

  app.use("/api/authors", authorsRouter);
  app.use("/api/channels", channelsRouter);
  app.use("/api/media-files", mediaFilesRouter);
  app.use("/api/steps", stepsRouter);
  app.use("/api/admin", adminRouter);

  app.use(uploadErrorHandler);

  return app;
}
