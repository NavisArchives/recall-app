import express from "express";
import http from "node:http";
import cors from "cors";
import { Server as SocketIOServer } from "socket.io";

import { env } from "./config/env.js";
import { authorsRouter } from "./routes/authors.js";
import { channelsRouter } from "./routes/channels.js";
import { mediaFilesRouter } from "./routes/mediaFiles.js";
import { stepsRouter } from "./routes/steps.js";
import { adminRouter } from "./routes/admin.js";
import { startNfcHandler } from "./nfc/nfcHandler.js";

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: { origin: env.frontendOrigin },
});

app.use(cors({ origin: env.frontendOrigin }));
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/api/authors", authorsRouter);
app.use("/api/channels", channelsRouter);
app.use("/api/media-files", mediaFilesRouter);
app.use("/api/steps", stepsRouter);
app.use("/api/admin", adminRouter);

io.on("connection", (socket) => {
  console.log(`[socket] Client connected: ${socket.id}`);
  socket.on("disconnect", () => {
    console.log(`[socket] Client disconnected: ${socket.id}`);
  });
});

startNfcHandler(io);

server.listen(env.port, () => {
  console.log(`[server] Recall backend listening on http://localhost:${env.port}`);
});
