import { useState } from "react";
import { BookOpen, Check, Image as ImageIcon, ListChecks, Mic, Plus, Sparkles } from "lucide-react";

type ContentTab = "pictures" | "voice" | "recipes" | "instructions";

const TABS: {
  id: ContentTab;
  label: string;
  icon: typeof ImageIcon;
  channel: string;
  title: string;
  subtitle: string;
  contributor: string;
  cardStatus: string;
  previewText: string;
  image: string;
  badge: string;
}[] = [
  {
    id: "pictures",
    label: "Pictures",
    icon: ImageIcon,
    channel: "03",
    title: "Summer in Sicily",
    subtitle: "9 photographs · August 1994",
    contributor: "Added by Andy",
    cardStatus: "Linked to printed card #03",
    previewText: "Drop photos from your phone, add one warm sentence per picture, and they appear on Channel 03 at home.",
    image: "/site/sicily.jpg",
    badge: "ALBUM",
  },
  {
    id: "voice",
    label: "Voice messages",
    icon: Mic,
    channel: "11",
    title: "Sunday lunch reminder",
    subtitle: "0:42 voice note · Géraldine",
    contributor: "Recorded by Géraldine",
    cardStatus: "Plays automatically on Channel 11",
    previewText: "Record a short reassuring voice note from anywhere. She hears a familiar voice — never a synthetic assistant.",
    image: "/site/geraldine-11.jpg",
    badge: "VOICE",
  },
  {
    id: "recipes",
    label: "Recipes",
    icon: BookOpen,
    channel: "07",
    title: "Grandma's lemon cake",
    subtitle: "3 calm steps · 180°C",
    contributor: "Added by Géraldine",
    cardStatus: "Linked to printed card #07",
    previewText: "Turn a favourite family recipe into large, unhurried one-step-at-a-time screens with clear photographs.",
    image: "/site/christine-window.jpg",
    badge: "RECIPE",
  },
  {
    id: "instructions",
    label: "Instructions",
    icon: ListChecks,
    channel: "14",
    title: "Morning coffee routine",
    subtitle: "4 simple steps · everyday guide",
    contributor: "Added by Andy",
    cardStatus: "Linked to kitchen card #14",
    previewText: "Gentle visual walkthroughs for everyday moments — making coffee, watering the plants, or locking up at night.",
    image: "/site/geraldine-8.jpg",
    badge: "GUIDE",
  },
];

const SHELF_CARDS = [
  { num: "01", title: "Family Sundays", meta: "12 photos", src: "/site/geraldine-8.jpg", tab: "pictures" as ContentTab },
  { num: "03", title: "Summer in Sicily", meta: "9 photos", src: "/site/sicily.jpg", tab: "pictures" as ContentTab },
  { num: "07", title: "Lemon cake recipe", meta: "3 steps", src: "/site/christine-window.jpg", tab: "recipes" as ContentTab },
  { num: "11", title: "Voice from Géraldine", meta: "0:42 voice", src: "/site/geraldine-11.jpg", tab: "voice" as ContentTab },
];

/**
 * Crisp, interactive React preview of the real Recall Family Workspace.
 * Replaces static blurry screenshots with a live, vector-sharp demonstration of
 * how families add pictures, voice messages, recipes, and instructions.
 */
export function FamilyWorkspaceShowcase() {
  const [activeTab, setActiveTab] = useState<ContentTab>("pictures");
  const current = TABS.find((t) => t.id === activeTab) ?? TABS[0];

  return (
    <div
      className="relative overflow-hidden rounded-[24px] p-5 sm:p-7"
      style={{
        background:
          "radial-gradient(90% 80% at 15% 0%, rgba(52, 86, 108, 0.28) 0%, rgba(15, 17, 22, 0.96) 62%)",
        border: "1px solid rgba(255, 255, 255, 0.13)",
        boxShadow: "0 36px 96px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
      }}
    >
      {/* Top Floating Workspace Bar (mirrors real Recall AdminLayout) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-2.5">
          <span className="text-[14px] font-bold tracking-[0.04em] text-white">
            RECALL<span className="text-[#c87941]">.</span>
          </span>
          <span className="hidden font-mono text-[10px] tracking-[0.14em] text-white/40 sm:inline">
            FAMILY WORKSPACE
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1 text-[11.5px]">
          <span className="rounded-full px-2.5 py-1 text-white/55">Overview</span>
          <span className="rounded-full bg-[#c87941]/25 px-2.5 py-1 font-medium text-[#f3c7a7]">
            Memory Shelf
          </span>
          <span className="hidden rounded-full px-2.5 py-1 text-white/55 sm:inline">
            Contributors
          </span>
          <span className="hidden rounded-full px-2.5 py-1 text-white/55 sm:inline">Cards</span>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#c87941] px-3 py-1.5 text-[11.5px] font-medium text-white">
          <Plus size={13} />
          New channel
        </div>
      </div>

      {/* Interactive Content-Type Selector */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#e29a68]">
            CHOOSE WHAT YOU WANT TO ADD
          </p>
          <p className="mt-1 text-[13.5px] text-white/65">
            Everything you add in the workspace syncs quietly to the living-room screen.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = t.id === activeTab;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12.5px] font-medium transition-all"
                style={{
                  background: active ? "rgba(200, 121, 65, 0.22)" : "rgba(255, 255, 255, 0.05)",
                  border: active
                    ? "1px solid rgba(226, 154, 104, 0.55)"
                    : "1px solid rgba(255, 255, 255, 0.1)",
                  color: active ? "#ffffff" : "rgba(255, 255, 255, 0.68)",
                }}
              >
                <Icon size={13} className={active ? "text-[#e29a68]" : "text-white/50"} />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Active Channel Editor Preview + Vertical Memory Shelf */}
      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        {/* Active Channel Card (updates smoothly on click) */}
        <div
          key={current.id}
          className="pub-channel-enter flex flex-col justify-between rounded-[18px] p-5 lg:col-span-6"
          style={{
            background: "rgba(255, 255, 255, 0.04)",
            border: "1px solid rgba(255, 255, 255, 0.11)",
          }}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-[#c87941]/20 px-2 py-0.5 font-mono text-[11px] font-bold text-[#e29a68]">
                  CHANNEL {current.channel}
                </span>
                <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] tracking-[0.12em] text-white/60">
                  {current.badge}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-300/90">
                <Check size={11} />
                SYNCED TO SCREEN
              </span>
            </div>

            <div className="mt-4 flex items-center gap-4">
              <img
                src={current.image}
                alt={current.title}
                className="h-20 w-20 shrink-0 rounded-[12px] object-cover ring-1 ring-white/15 sm:h-24 sm:w-24"
              />
              <div className="min-w-0">
                <h3 className="truncate text-[18px] font-medium text-white">{current.title}</h3>
                <p className="mt-0.5 text-[13px] text-white/60">{current.subtitle}</p>
                <p className="mt-2 font-mono text-[10.5px] text-[#e29a68]/90">
                  {current.contributor} · {current.cardStatus}
                </p>
              </div>
            </div>

            <p className="mt-4 text-[13.5px] leading-[1.6] text-white/75">{current.previewText}</p>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-3.5 text-[12px] text-white/55">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles size={13} className="text-[#e29a68]" />
              Ready on her screen in seconds
            </span>
            <span className="font-mono text-[10.5px] text-white/45">NO APP UPDATE NEEDED</span>
          </div>
        </div>

        {/* Vertical Memory Shelf Cards (mirrors real tall ShelfPage cards) */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-6">
          {SHELF_CARDS.map((card) => {
            const highlighted = card.num === current.channel;
            return (
              <button
                key={card.num}
                type="button"
                onClick={() => setActiveTab(card.tab)}
                className="group relative overflow-hidden rounded-[14px] text-left transition-all"
                style={{
                  aspectRatio: "3 / 4.2",
                  border: highlighted
                    ? "1.5px solid rgba(226, 154, 104, 0.75)"
                    : "1px solid rgba(255, 255, 255, 0.12)",
                  boxShadow: highlighted ? "0 12px 32px rgba(200, 121, 65, 0.2)" : "none",
                }}
              >
                <img
                  src={card.src}
                  alt={card.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.05) 45%, rgba(0,0,0,0.88) 100%)",
                  }}
                />
                <span className="absolute left-2 top-2 rounded-md bg-black/65 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#e29a68] backdrop-blur">
                  {card.num}
                </span>
                <div className="absolute inset-x-2.5 bottom-2.5">
                  <div className="truncate text-[12px] font-medium text-white">{card.title}</div>
                  <div className="font-mono text-[9.5px] text-white/60">{card.meta}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
