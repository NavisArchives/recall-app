import multer from "multer";

// Files are buffered in memory then streamed straight to Supabase Storage —
// nothing is written to local disk.
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 200 * 1024 * 1024 },
});
