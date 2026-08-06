import { createClient } from "@supabase/supabase-js";
import ws from "ws";
import { config } from "dotenv";
config();
const s = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false }, realtime: { transport: ws } });
const { error } = await s.rpc("accept_invitation", {
  p_invitation_id: "00000000-0000-0000-0000-000000000000",
  p_account_id: null,
  p_email: "probe@example.invalid", p_display_name: "probe",
  p_name: "probe", p_address: null, p_pin_hash: "x",
  p_install_name: "probe", p_install_username: "probe-x", p_install_secret: "x",
});
console.log(error ? `${error.code} ${error.message}` : "no error");
