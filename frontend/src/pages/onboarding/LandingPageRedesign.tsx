import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Plus, Image as ImageIcon, Music2, Mic, ChevronLeft, ChevronRight } from "lucide-react";
import { LANGS, useLang } from "@/lib/publicLang";
import { landingCopy } from "./landingCopy";
import "./landingRedesign.css";

const IDS = ["what-they-see", "what-you-see", "our-story", "pricing"];
type Content = "album" | "voice";
const MODES: Content[] = ["album", "voice"];
const DISPLAY_ASSETS = { album: "/site/marketing-captures/display-album.png", voice: "/site/marketing-captures/display-voice.png" };
const WORKSPACE_ASSETS = ["/site/marketing-captures/workspace-overview.png", "/site/marketing-captures/workspace-new-channel.png", "/site/marketing-captures/workspace-add-album.png"];

export function LandingPage() {
  const [lang, setLang] = useLang();
  const t = landingCopy[lang];
  const root = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState(false);
  const [content, setContent] = useState<Content>("album");
  const [digits, setDigits] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [step, setStep] = useState(0);
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const number = content === "album" ? "02" : "07";

  useEffect(() => { document.title = "Recall — " + t.eyebrow; }, [t.eyebrow]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) setStep(Number((e.target as HTMLElement).dataset.step)); });
    }, {root: root.current, rootMargin: "-30% 0px -35% 0px", threshold: 0});
    root.current?.querySelectorAll("[data-step]").forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!menu) return;
    const close = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [menu]);

  function open(mode: Content) { setContent(mode); setDigits(""); setInvalid(false); clearTimeout(timer.current); }
  function pressDigit(digit: string) {
    clearTimeout(timer.current); setInvalid(false);
    const next = digits + digit;
    if (next.length < 2) { setDigits(next); timer.current = setTimeout(() => setDigits(""), 3500); }
    else {
      const options: Record<string, Content> = {"02": "album", "07": "voice"};
      if (options[next]) open(options[next]); else { setInvalid(true); setDigits(""); }
    }
  }
  function selectStep(index: number) {
    setStep(index);
    root.current?.querySelector(`[data-step="${index}"]`)?.scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center"});
  }

  const screen = (_hero = false) => <div className="rl-display rl-captured-display">
    <img src={DISPLAY_ASSETS[content]} alt={`${t.demo}: ${content === "album" ? t.album : t.types[2]}`} />
  </div>;

  return <div className="rl-site" ref={root}>
    <a className="rl-skip" href="#rl-content">{lang === "en" ? "Skip to content" : lang === "fr" ? "Aller au contenu" : "Naar de inhoud"}</a>
    <header className="rl-header"><div className="rl-container rl-nav"><a href="#rl-content" className="rl-wordmark">RECALL<span>.</span></a><nav aria-label="Main navigation" className="rl-nav-links">{t.nav.map((label,i)=><a key={IDS[i]} href={`#${IDS[i]}`}>{label}</a>)}</nav><div className="rl-nav-actions"><select aria-label="Language" value={lang} onChange={e=>setLang(e.target.value as typeof lang)}>{LANGS.map(l=><option key={l} value={l}>{l.toUpperCase()}</option>)}</select><Link className="rl-login" to="/login">{t.login}</Link><button className="rl-menu-button" aria-expanded={menu} aria-controls="rl-mobile-nav" aria-label={t.menu} onClick={()=>setMenu(!menu)}>{menu ? <X size={21}/> : <Menu size={21}/>}</button></div></div>{menu && <nav id="rl-mobile-nav" className="rl-mobile-nav" aria-label="Mobile navigation">{t.nav.map((label,i)=><a href={`#${IDS[i]}`} key={IDS[i]} onClick={()=>setMenu(false)}>{label}</a>)}</nav>}</header>
    <div id="rl-content">
      <section className="rl-hero"><div className="rl-hero-atmosphere" aria-hidden="true"/><div className="rl-container rl-hero-grid"><div className="rl-hero-copy"><p className="rl-eyebrow">{t.eyebrow}</p><h1>{t.headline}<br/><em>{t.headlineEnd}</em></h1><p className="rl-hero-lead">{t.lead}</p><p className="rl-hero-intro">{t.intro}</p><div className="rl-actions"><a className="rl-button" href="#what-they-see">{t.explore}</a><Link className="rl-text-link" to="/request">{t.invite}</Link></div></div><div className="rl-hero-screen"><div className="rl-screen-ambient" aria-hidden="true"/>{screen(true)}<div className="rl-screen-base" aria-hidden="true"/><p className="rl-screen-note">{t.demo}</p></div></div><a className="rl-hero-scroll" href="#what-they-see"><span/>{t.contentLabel}</a></section>

      <section id="what-they-see" className="rl-content-section rl-section"><div className="rl-container"><div className="rl-section-heading"><div><p className="rl-eyebrow">{t.contentLabel}</p><h2>{t.contentTitle} <em>{t.contentEnd}</em></h2></div><p>{t.contentIntro}</p></div><div className="rl-content-gallery"><article className="rl-content-card rl-card-album"><img src="/site/sicily.jpg" alt={t.album} loading="lazy"/><div className="rl-content-card-copy"><ImageIcon size={21}/><h3>{t.types[0]}</h3><p>{t.descriptions[0]}</p></div></article><article className="rl-content-card rl-card-music"><div className="rl-content-vinyl" aria-hidden="true"><span><Music2 size={31}/></span></div><div className="rl-content-card-copy"><Music2 size={21}/><h3>{t.types[1]}</h3><p>{t.descriptions[1]}</p></div></article><article className="rl-content-card rl-card-voice"><div className="rl-content-wave" aria-hidden="true">{[20,45,31,65,84,52,33,71,46,25,57,38].map((height,i)=><i key={i} style={{height}}/>)}</div><div className="rl-content-card-copy"><Mic size={21}/><h3>{t.types[2]}</h3><p>{t.descriptions[2]}</p></div></article></div><p className="rl-guides-note">{t.types[3]} <span>{t.descriptions[3]}</span></p></div></section>

      <section className="rl-access-section rl-section"><div className="rl-container"><div className="rl-centered-heading"><p className="rl-eyebrow">{t.access}</p><h2>{t.accessTitle}<br/><em>{t.accessEnd}</em></h2></div><div className="rl-interaction-layout"><div className="rl-remote-side"><div className="rl-remote" role="group" tabIndex={0} aria-label="Interactive demonstration remote" onKeyDown={event => { if (/^[0-9]$/.test(event.key)) { event.preventDefault(); pressDigit(event.key); } }}><div className="rl-remote-readout" role="status" aria-live="polite">{invalid ? "02 / 07" : digits ? digits + "_" : number}</div><div className="rl-remote-dpad"><button aria-label="Previous content" onClick={()=>open(content === "album" ? "voice" : "album")}><ChevronLeft size={16}/></button><button className="rl-remote-ok" aria-label="Open album" onClick={()=>open("album")}>OK</button><button aria-label="Next content" onClick={()=>open(content === "album" ? "voice" : "album")}><ChevronRight size={16}/></button></div><div className="rl-number-keys">{[1,2,3,4,5,6,7,8,9].map(n=><button key={n} aria-label={String(n)} onClick={()=>pressDigit(String(n))}>{n}</button>)}<button className="rl-zero-key" aria-label="0" onClick={()=>pressDigit("0")}>0</button></div><span className="rl-remote-logo">RECALL.</span></div><div className="rl-control-copy"><h3>{t.remote}</h3><p>{t.remoteBody}</p></div></div><div className="rl-interactive-screen"><div aria-live="polite">{screen()}</div><div className="rl-screen-base" aria-hidden="true"/><div className="rl-demo-options">{MODES.map((mode,i)=><button key={mode} aria-pressed={content===mode} onClick={()=>open(mode)}>{["02","07"][i]} <span>{t.types[i === 0 ? 0 : 2]}</span></button>)}</div></div><div className="rl-card-side"><button className="rl-physical-card" aria-label={t.card} onClick={()=>open("album")}><span>02</span><img src="/site/sicily.jpg" alt="" loading="lazy"/><strong>{t.album}</strong></button><div className="rl-mini-dock" aria-hidden="true"/><div className="rl-control-copy"><h3>{t.card}</h3><p>{t.cardBody}</p></div></div></div></div></section>

      <section id="what-you-see" className="rl-family-section rl-section"><div className="rl-container"><div className="rl-section-heading"><div><p className="rl-eyebrow">{t.familyLabel}</p><h2>{t.familyTitle}<br/><em>{t.familyEnd}</em></h2></div><p>{t.familyIntro}</p></div><div className="rl-workspace-story"><div className="rl-workspace-sticky"><div className="rl-workspace-frame">{WORKSPACE_ASSETS.map((name,index)=><div className="rl-workspace-view" key={name} hidden={step!==index}><img src={name} alt={t.steps[index]} loading="lazy"/><span className="rl-capture-tag">{t.capture}</span></div>)}</div><div className="rl-step-controls" aria-label="Workspace preview">{t.steps.map((label,i)=><button key={label} aria-label={label} aria-pressed={step===i} onClick={()=>selectStep(i)}><span/></button>)}</div></div><div className="rl-workspace-narrative">{t.steps.map((title,i)=><div className="rl-workspace-step" data-step={i} key={title}><span className="rl-step-mark"><Plus size={18}/></span><h3>{title}</h3><p>{t.stepBodies[i]}</p></div>)}</div></div><p className="rl-ownership">{t.ownership}</p></div></section>

      <section id="our-story" className="rl-story-section rl-section"><div className="rl-container"><div className="rl-story-origin"><div><p className="rl-eyebrow">{t.storyLabel}</p><h2>{t.storyTitle}<br/><em>{t.storyEnd}</em></h2></div><p>{t.storyBody}</p></div><div className="rl-quote"><span className="rl-quote-mark" aria-hidden="true">“</span><blockquote>{t.quote}</blockquote><p>{t.quoteBy}</p><div className="rl-proof-line">{t.validation}</div></div></div></section>

      <section id="pricing" className="rl-pricing-section rl-section"><div className="rl-container"><div className="rl-centered-heading"><p className="rl-eyebrow">{t.pricingLabel}</p><h2>{t.pricingTitle}<br/><em>{t.pricingEnd}</em></h2></div><div className="rl-billing" role="group" aria-label="Billing period"><button aria-pressed={billing === "monthly"} onClick={()=>setBilling("monthly")}>{lang === "en" ? "Monthly" : lang === "fr" ? "Mensuel" : "Maandelijks"}</button><button aria-pressed={billing === "yearly"} onClick={()=>setBilling("yearly")}>{lang === "en" ? "Yearly" : lang === "fr" ? "Annuel" : "Jaarlijks"}<span>€275</span></button></div><div className="rl-price-grid">{["Recall", "Recall Dock"].map((name,i)=><article className="rl-price-card" key={name}><div className="rl-price-header"><h3>{name}</h3><p>{i===0 ? t.existing : t.dedicated}</p></div><div className="rl-price"><strong>{billing === "monthly" ? "€25" : "€275"}</strong><span>{billing === "monthly" ? t.month : lang === "en" ? "/ year" : lang === "fr" ? "/ an" : "/ jaar"}</span></div><p className="rl-price-setup">{i===0 ? "€75 " + t.setup : t.hardware}</p><p className="rl-price-includes">{t.includes}</p><Link className="rl-button rl-button-outline" to={`/request?configuration=${i === 0 ? "digital" : "dock"}&billing=${billing}`}>{t.invite}</Link></article>)}</div><p className="rl-vat">{t.vat}</p></div></section>

      <section className="rl-invitation-section rl-section"><div className="rl-invitation-bg" aria-hidden="true"/><div className="rl-container"><p className="rl-eyebrow">Recall</p><h2>{t.closeTitle}<br/><em>{t.closeEnd}</em></h2><p>{t.closeBody}</p><Link className="rl-button" to="/request">{t.invite}</Link><small>{t.noCharge}</small></div></section>
    </div><footer className="rl-footer"><div className="rl-container"><div><a className="rl-wordmark" href="#rl-content">RECALL<span>.</span></a><p>{t.footer}</p></div><nav aria-label="Footer navigation">{t.nav.map((label,i)=><a href={`#${IDS[i]}`} key={IDS[i]}>{label}</a>)}<Link to="/privacy">{t.privacy}</Link><Link to="/terms">{t.terms}</Link><Link to="/login">{t.login}</Link></nav></div></footer>
  </div>;
}
