import type { Server as SocketIOServer } from "socket.io";
import { env } from "../config/env.js";

// Block 4 is the first user-data block on Mifare Classic/Ultralight tags —
// that's where the 2-digit channel number is written when a tag is provisioned.
const CHANNEL_BLOCK = 4;

export function startNfcHandler(io: SocketIOServer) {
  if (!env.nfcEnabled) {
    console.log("[nfc] Disabled via NFC_ENABLED=false");
    return;
  }

  // nfc-pcsc requires native PC/SC bindings that aren't available on every
  // machine (and aren't needed outside of the physical kiosk), so it's an
  // optional dependency loaded dynamically at runtime.
  import("nfc-pcsc")
    .then(({ NFC }) => {
      const nfc = new NFC();

      nfc.on("reader", (reader: any) => {
        console.log(`[nfc] Reader attached: ${reader.reader.name}`);

        reader.on("card", async (card: any) => {
          try {
            const data = await reader.read(CHANNEL_BLOCK, 16);
            const tagNumber = data.toString("utf8").replace(/\0/g, "").trim();
            console.log(`[nfc] Tag scanned: ${tagNumber}`);
            io.emit("tagNumber", tagNumber);
          } catch (err) {
            console.error("[nfc] Failed to read card", err);
          }
        });

        reader.on("error", (err: Error) => {
          console.error(`[nfc] Reader error: ${reader.reader.name}`, err);
        });
      });

      nfc.on("error", (err: Error) => {
        console.error("[nfc] NFC error", err);
      });
    })
    .catch((err) => {
      console.warn(
        "[nfc] nfc-pcsc not available — NFC scanning disabled. Keyboard input still works.",
        err instanceof Error ? err.message : err
      );
    });
}
