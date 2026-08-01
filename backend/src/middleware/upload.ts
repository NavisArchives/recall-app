import multer from "multer";

// Files are buffered in memory then streamed straight to Supabase Storage —
// nothing is written to local disk. Limits are deliberately tight: memory
// storage means concurrent uploads compete for process memory.
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024,
    files: 20,
    fields: 20,
  },
});
