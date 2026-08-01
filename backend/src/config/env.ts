import "dotenv/config";

function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const sessionSecret = required("SESSION_SECRET", process.env.SESSION_SECRET);

if (sessionSecret.length < 32) {
  throw new Error("SESSION_SECRET must be at least 32 characters");
}

export const env = {
  port: Number(process.env.PORT ?? 4000),
  frontendOrigin: process.env.FRONTEND_ORIGIN ?? "http://localhost:5173",
  isProduction: process.env.NODE_ENV === "production",

  supabaseUrl: required("SUPABASE_URL", process.env.SUPABASE_URL),
  supabaseServiceRoleKey: required(
    "SUPABASE_SERVICE_ROLE_KEY",
    process.env.SUPABASE_SERVICE_ROLE_KEY
  ),

  // No default: an unset admin password must fail startup rather than fall back
  // to a guessable value.
  adminPassword: required("ADMIN_PASSWORD", process.env.ADMIN_PASSWORD),
  sessionSecret,
};
