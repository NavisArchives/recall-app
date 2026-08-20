# Recall — Hardware Architecture & Sourcing
*Researched 18 August 2026. Review status: DRAFT — bench tests pending.*

## The system (three components + dock)

| Component | Choice | Cost (1–10 units) | Why |
|---|---|---|---|
| **Hub** | Raspberry Pi 5 (in the dock), HDMI to family TV | ~€140 | Only platform passing every test: boots straight into the kiosk web app (no visible OS), USB HID inputs just work, survives power cuts, HDMI-CEC wakes the TV and grabs the input, remote-manageable (Tailscale; balenaCloud at fleet scale). Buy boards early — DRAM price crisis. |
| **Remote** | FLIRC USB dongle (€29) + One For All URC6821 big-button IR remote (€34) | ~€60 | Any IR remote becomes plain keyboard digits/arrows — zero code changes. A TV remote is a 50-year practiced gesture (procedural memory). Unmapped buttons do nothing → wrong presses are silent. **No Bluetooth for the subject's device.** Premium: custom-printed remote (Remote Control World, single units). Note: Seki/Doro "dementia remotes" have NO digit keys. |
| **NFC** | D-Logic JustID OEM board (bare PCB, HID keyboard mode) | €33 | Current architecture unchanged; 55mm range; reads through 3–4mm plastic or wood. Screwed under the dock lid — card just LAYS on top. At ~500 units: Elatec Nano M / VTAP50 with custom flat antenna. **Never ACR122U** (not a keyboard emulator — note: the 2024 thesis prototype used one WITH host software; the HID architecture replaced that). |
| **Cards** | NTAG213, personal photos printed | ~€45/30 cards | Badgy100 printer (~€575, buy at 10–20 families) → €1.40/card in-house same-day vs ~€6 outsourced per unique layout. Full-size cards only (mini stickers lose range). |
| **Dock** | Flat lay-on surface, ZERO buttons, no slot | €80–150 printed | Patent design-around (Enna EP4302169A1 claims recessed slot + two buttons) AND better dementia UX. MJF nylon dyed + vapor-smoothed at **Materialise (Leuven — walk in)**; demo units get a CNC oak/walnut top from a local workshop. |

**Kit totals:** ≈ €360–430 now → ≈ €290–320 at 50 units → ≈ €205–230 at 500.

## Rejected platforms (and why — keep for when someone asks)

- **Apple TV:** no browser, no USB — the NFC reader physically cannot connect.
- **Fire TV:** new devices (Vega OS) banned sideloading platform-wide.
- **Google TV Streamer:** USB-hub roulette, Google UI underneath, no true lockdown. Demo only.
- **Android TV boxes (Homatics Box R 4K Plus ~€140):** the credible fallback; MDM provisioning is the known trapdoor — test before committing.
- **Tablet kit (Tab A11+):** fully specced as plan B; no affordable Samsung tablet has NFC hardware, so USB reader needed either way.

## Manufacturing path

- **1–10 units:** print on demand (no minimums anywhere). Sourcing: Coolblue Zakelijk/bol.com zakelijk next-day for hubs/stands/cables; **NFC always from specialists** (NFC21 Germany, D-Logic); never UK suppliers (Brexit customs).
- **~50 units:** freelance industrial designer €6–12k (studio €15–40k; Howest Kortrijk student round nearly free) — **VLAIO ontwikkelingsproject covers 45–50% of this**. Vacuum casting (Makernaut BE / FlinQ NL) for injection-molded look.
- **~300–500 units:** the injection-molding cliff — €3–8k tooling (China) or from ~€1,350/mold (Protolabs EU). Toniebox lesson: fabric-over-foam hides molding sins.
- **Compliance:** certified components in a passive shell = EMC self-declaration, no new radio, no €10–30k campaign. One day of a compliance consultant (~€1–2k) before scale. Founder assembles until well past 150 kits/yr.

## Open items (bench tests before freezing)

1. FLIRC + chosen remote model: record buttons twice, set inter-key delay, verify no sticky keys.
2. JustID read range through the actual dock lid material (3–4mm).
3. HDMI-CEC behavior per TV brand at install (checklist item for every home).
4. Builder change: input handler treats fast digit bursts (<~50ms) as card scans, human-speed as typing; debounce repeated digits ~100ms.
5. The TV trade-off: on the family TV, Recall is one HDMI input; an off TV shows nothing. Decide: TV-hub standard + dedicated always-on screen as late-stage option?
