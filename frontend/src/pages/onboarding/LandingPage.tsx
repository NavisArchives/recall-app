import "./site.css";
import { HeroGround, Hero } from "./landing/Hero";
import { SiteNav } from "./landing/SiteNav";
import { Problem } from "./landing/Problem";
import { HowItWorks } from "./landing/HowItWorks";
import { TheirScreen } from "./landing/TheirScreen";
import { OurScreen } from "./landing/OurScreen";
import { LivingArchive } from "./landing/LivingArchive";
import { Postcards } from "./landing/Postcards";
import { Pricing } from "./landing/Pricing";
import { FinalCta } from "./landing/FinalCta";

/**
 * The front door — "Recall Website.dc.html" (Claude Design project
 * 6d67cd0d, 17 Sep 2026), rebuilt section for section.
 *
 * A light page (the sign-in door behind it stays dark), Archivo for the
 * headings, Roboto for the reading, Roboto Mono for every label, the red dot
 * as the one accent. Where the design draws a product state — the channel on
 * her wall, the family's shelf, a printed card — it is drawn here the same
 * way: a picture of the product, never live data.
 *
 * THIS FILE IS A TABLE OF CONTENTS, and that is the change from the last
 * version. It used to be one 947-line component holding every section and a
 * copy table in three languages, so an edit to one section touched the file
 * every other section lived in. Each section is its own component now, under
 * ./landing, and each keeps its own copy beside its own layout — the same
 * rule the other public pages follow, one level further down.
 *
 * THE DARK GROUND IS SHARED BY TWO SECTIONS. `HeroGround` holds the blurred
 * photograph and its two gradients, and both the nav and the hero sit inside
 * it, so the bar is over the same photograph rather than over a colour that
 * happens to match it. The nav carries its own `position: relative` for the
 * same reason: the ground's overlays are absolutely positioned, and without
 * one the bar paints underneath them.
 *
 * Two places where the design file and the owner's later word disagree, and
 * the later word wins: the language switch is the shared component (the
 * design still draws the red-ringed version the owner replaced), and the
 * prices are the ones decided on 17 Sep — €75 or €490 one-time, then €25 a
 * month said once — rather than the mock's older figures.
 *
 * Sections 07, 09 and 11 of the previous build (the person/family split, the
 * privacy block, the invitation block) are gone because the new design does
 * not have them. What they said lives on /privacy and /request, which the
 * footer links.
 */
export function LandingPage() {
  return (
    <div className="site scroll-thin h-full overflow-y-auto">
      <HeroGround>
        <SiteNav />
        <Hero />
      </HeroGround>

      <Problem />
      <HowItWorks />
      <TheirScreen />
      <OurScreen />
      <LivingArchive />
      <Postcards />
      <Pricing />
      <FinalCta />
    </div>
  );
}
