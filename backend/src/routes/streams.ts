import { Router } from "express";
import { requireRole, requireArchive } from "../middleware/auth.js";
import { CAN_WRITE_CONTENT } from "../services/accessCodes.js";
import { fail } from "../lib/errors.js";
import {
  activityStream,
  contentStream,
  deviceStream,
  engagementStream,
  missionsStream,
  nfcStream,
  peopleStream,
  subjectStream,
} from "../services/streams.js";

export const streamsRouter = Router();

/**
 * M103 — thin wrappers, nothing more. The facts live in
 * `services/streams.ts`; these routes authenticate, scope, call, and answer.
 * A new consumer that can import the service should; a consumer on the other
 * side of HTTP reads these.
 */
const STREAMS = {
  subject: subjectStream,
  content: contentStream,
  people: peopleStream,
  nfc: nfcStream,
  missions: missionsStream,
  engagement: engagementStream,
  activity: activityStream,
  device: deviceStream,
} as const;

for (const [name, stream] of Object.entries(STREAMS)) {
  streamsRouter.get(`/${name}`, requireRole(CAN_WRITE_CONTENT), async (req, res) => {
    const archive = requireArchive(req, res);
    if (!archive) return;
    try {
      res.json(await stream(archive));
    } catch (err) {
      fail(res, 500, "That could not be read right now.", err);
    }
  });
}
