import { useEffect, useState, type MouseEvent, type KeyboardEvent } from "react";
import { ArrowDown, ArrowLeft, ArrowUpRight, Check, CheckCircle2, ChevronRight, ExternalLink, Move3D, RotateCcw, Share2 } from "lucide-react";
import { ATHLETEHUB_URL, CONE_DRILL_URL, CHECKLIST_STORAGE_KEY, NEWSLETTER_DESCRIPTION, NEWSLETTER_FEATURES, NEWSLETTER_IMAGES, NEWSLETTER_SOURCE_NOTE, NEWSLETTER_TITLE, PROFILE_CHECKLIST, parseProfileChecklist, type ProfileChecklistId } from "../lib/athleteHubNewsletter";
import "./AthleteHubNewsletter.css";

export default function AthleteHubNewsletter() {
  const [featureIndex, setFeatureIndex] = useState(0);
  const [completed, setCompleted] = useState<ProfileChecklistId[]>([]);
  const [motion, setMotion] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [notice, setNotice] = useState("");
  const feature = NEWSLETTER_FEATURES[featureIndex];
  const allowMotion = motion && !reducedMotion;

  useEffect(() => {
    const previousTitle = document.title;
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const previousDescription = description?.content;
    document.title = NEWSLETTER_TITLE;
    if (description) description.content = NEWSLETTER_DESCRIPTION;
    try { setCompleted(parseProfileChecklist(localStorage.getItem(CHECKLIST_STORAGE_KEY))); } catch { setStorageAvailable(false); }
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => {
      document.title = previousTitle;
      if (description && previousDescription != null) description.content = previousDescription;
      media.removeEventListener("change", update);
    };
  }, []);

  const storeChecklist = (next: ProfileChecklistId[]) => {
    setCompleted(next);
    try { localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next)); } catch { setStorageAvailable(false); }
  };
  const toggleChecklist = (id: ProfileChecklistId) => storeChecklist(completed.includes(id) ? completed.filter(value => value !== id) : [...completed, id]);
  const movePlate = (event: MouseEvent<HTMLElement>) => {
    if (!allowMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--tilt-x", `${-((event.clientY - rect.top) / rect.height - 0.5) * 5}deg`);
    event.currentTarget.style.setProperty("--tilt-y", `${((event.clientX - rect.left) / rect.width - 0.5) * 5}deg`);
  };
  const resetPlate = (event: MouseEvent<HTMLElement>) => {
    event.currentTarget.style.removeProperty("--tilt-x");
    event.currentTarget.style.removeProperty("--tilt-y");
  };
  const featureKeys = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const next = event.key === "ArrowRight" ? (index + 1) % NEWSLETTER_FEATURES.length : event.key === "ArrowLeft" ? (index + NEWSLETTER_FEATURES.length - 1) % NEWSLETTER_FEATURES.length : event.key === "Home" ? 0 : event.key === "End" ? NEWSLETTER_FEATURES.length - 1 : null;
    if (next == null) return;
    event.preventDefault(); setFeatureIndex(next);
    document.getElementById(`athletehub-tab-${next}`)?.focus();
  };
  const shareEdition = async () => {
    setNotice("");
    const url = new URL("/athletehub-newsletter", window.location.origin).href;
    try {
      if (navigator.share) await navigator.share({ title: "The Next Rep — AthleteHub Spotlight", text: "Your game deserves a story. Explore this AthleteHub spotlight from Cone Drill Builder.", url });
      else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(url); setNotice("Edition link copied."); }
      else setNotice("Copy this page’s address from your browser to share the edition.");
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError")) setNotice("Sharing is unavailable here. Copy this page’s address from your browser.");
    }
  };

  return (
    <main className="ah-newsletter" data-motion={allowMotion ? "on" : "off"}>
      <a className="ah-skip" href="#ah-story">Skip to newsletter</a>
      <header className="ah-header">
        <a href="/sports-desk" className="ah-back"><ArrowLeft size={15} /> <span>Sports Desk</span></a>
        <a href="#ah-top" className="ah-wordmark" aria-label="The Next Rep, top of newsletter"><span className="ah-mark" aria-hidden="true">N<span>/</span>R</span><span>THE NEXT REP<span className="ah-wordmark-sub">CONE DRILL BUILDER</span></span></a>
        <div className="ah-tools">
          <button type="button" className="ah-tool" onClick={() => setMotion(!motion)} aria-pressed={allowMotion} disabled={reducedMotion} title={reducedMotion ? "Your device prefers reduced motion" : "Toggle cinematic motion"}><Move3D size={15} /><span>{reducedMotion ? "Reduced motion" : motion ? "Motion on" : "Motion off"}</span></button>
          <button type="button" className="ah-tool ah-share" onClick={shareEdition} aria-label="Share newsletter edition"><Share2 size={15} /><span>Share</span></button>
        </div>
      </header>

      <div id="ah-top" className="ah-shell">
        <div className="ah-issue-line"><span><span className="ah-live-dot" /> ATHLETEHUB SPOTLIGHT</span><span>ISSUE 01 <span className="ah-slash">/</span> DECEMBER 2026</span></div>
        <section id="ah-story" className="ah-hero" aria-labelledby="ah-headline">
          <div className="ah-hero-copy">
            <p className="ah-eyebrow">BEYOND THE FINAL WHISTLE</p>
            <h1 id="ah-headline">The<br /> next <em>rep.</em></h1>
            <h2>Make your athlete story<br className="ah-desktop-break" /> easy to find.</h2>
            <p className="ah-deck">You put in the work. Give your bio, stats, highlights, and social links a place to come together on <strong>AthleteHub.</strong></p>
            <a href={ATHLETEHUB_URL} target="_blank" rel="noopener noreferrer" className="ah-cta">Explore AthleteHub <ArrowUpRight size={19} /></a>
            <a className="ah-read-link" href="#ah-platform">Inside this spotlight <ArrowDown size={14} /></a>
            <a href={CONE_DRILL_URL} target="_blank" rel="noopener noreferrer" className="ah-publisher-link">Presented by Cone Drill Builder<span>conedrill.com <ArrowUpRight size={13} /></span></a>
          </div>
          <figure className="ah-hero-figure">
            <div className="ah-plate" onMouseMove={movePlate} onMouseLeave={resetPlate}>
              <img src={NEWSLETTER_IMAGES[0].src} alt={NEWSLETTER_IMAGES[0].alt} width={NEWSLETTER_IMAGES[0].width} height={NEWSLETTER_IMAGES[0].height} fetchPriority="high" />
              <span className="ah-plate-corner ah-corner-tl" /><span className="ah-plate-corner ah-corner-br" />
            </div>
            <figcaption><span>01 <span className="ah-slash">/</span> YOUR GAME. YOUR STORY.</span><span>AI-GENERATED CAMPAIGN VISUAL</span></figcaption>
            <div className="ah-hero-note"><span className="ah-line" /><p>Build the presence.<br /><strong>Let your story do the talking.</strong></p></div>
          </figure>
        </section>

        <nav className="ah-chapters" aria-label="Newsletter chapters"><a href="#ah-platform"><span>01</span> The platform <ChevronRight size={14} /></a><a href="#ah-presence"><span>02</span> Build your presence <ChevronRight size={14} /></a><a href="#ah-checklist"><span>03</span> Your next move <ChevronRight size={14} /></a></nav>

        <section id="ah-platform" className="ah-platform" aria-labelledby="ah-platform-title">
          <div className="ah-section-label"><span>01 / THE PLATFORM</span><span className="ah-label-rule" /></div>
          <div className="ah-section-heading"><h2 id="ah-platform-title">More than a highlight.<br /><em>A fuller athlete story.</em></h2><p>Three ways AthleteHub’s public platform helps athletes present themselves. Select a chapter to look closer.</p></div>
          <div className="ah-feature-spread">
            <div className="ah-feature-tabs" role="tablist" aria-label="AthleteHub features">
              {NEWSLETTER_FEATURES.map((item, index) => <button type="button" key={item.id} id={`athletehub-tab-${index}`} role="tab" aria-selected={featureIndex === index} aria-controls={`athletehub-panel-${index}`} tabIndex={featureIndex === index ? 0 : -1} onClick={() => setFeatureIndex(index)} onKeyDown={event => featureKeys(event, index)} style={{ "--feature-color": item.color } as React.CSSProperties}><span>{item.number}</span><strong>{item.label}</strong><ArrowUpRight size={19} /></button>)}
            </div>
            <div className="ah-feature-panel" role="tabpanel" id={`athletehub-panel-${featureIndex}`} aria-labelledby={`athletehub-tab-${featureIndex}`} tabIndex={0} style={{ "--feature-color": feature.color } as React.CSSProperties}>
              <span className="ah-feature-index" aria-hidden="true">{feature.number}</span><div className="ah-feature-content"><p className="ah-eyebrow">{feature.label}</p><h3>{feature.title}</h3><p>{feature.copy}</p><div className="ah-editor-note"><span>THE NEXT REP TAKE</span><p>{feature.action}</p></div><a href={feature.href} target="_blank" rel="noopener noreferrer" className="ah-text-link">{feature.linkLabel} <ArrowUpRight size={15} /></a></div>
            </div>
          </div>
        </section>

        <section id="ah-presence" className="ah-presence" aria-labelledby="ah-presence-title">
          <div className="ah-section-label"><span>02 / BUILD YOUR PRESENCE</span><span className="ah-label-rule" /></div>
          <div className="ah-presence-spread">
            <figure><div className="ah-plate ah-second-plate" onMouseMove={movePlate} onMouseLeave={resetPlate}><img src={NEWSLETTER_IMAGES[1].src} alt={NEWSLETTER_IMAGES[1].alt} width={NEWSLETTER_IMAGES[1].width} height={NEWSLETTER_IMAGES[1].height} loading="lazy" /></div><figcaption><span>02 / ATHLETE PRESENCE</span><span>CONCEPTUAL CAMPAIGN SCENE</span></figcaption></figure>
            <div className="ah-presence-copy"><p className="ah-eyebrow">THE WORK DESERVES CONTEXT</p><h2 id="ah-presence-title">Your highlights<br />are the start.<br /><em>Your story<br />connects them.</em></h2><p>A clear bio. Relevant stats. The moments that show your growth. Make it easier for someone new to understand who you are as an athlete.</p><p className="ah-small-note">AthleteHub describes discovery by coaches, scouts, and sponsors. Recruitment, representation, and sponsorship are not guaranteed.</p><a href={ATHLETEHUB_URL} target="_blank" rel="noopener noreferrer" className="ah-text-link">See AthleteHub for yourself <ArrowUpRight size={15} /></a></div>
          </div>
        </section>

        <section id="ah-checklist" className="ah-next" aria-labelledby="ah-next-title">
          <div className="ah-next-intro"><p className="ah-eyebrow">03 / YOUR NEXT MOVE</p><h2 id="ah-next-title">Get your<br /><em>story ready.</em></h2><p>A simple preparation checklist before you explore AthleteHub. Your selections stay in this browser; this does not create or update an AthleteHub profile.</p><div className="ah-progress-label" role="status" aria-live="polite"><CheckCircle2 size={15} /><span>{completed.length} of {PROFILE_CHECKLIST.length} ready</span></div><div className="ah-progress-track" role="progressbar" aria-label="Profile preparation progress" aria-valuemin={0} aria-valuemax={PROFILE_CHECKLIST.length} aria-valuenow={completed.length}><span style={{ width: `${completed.length / PROFILE_CHECKLIST.length * 100}%` }} /></div></div>
          <div className="ah-checklist"><div className="ah-checklist-top"><span>YOUR PROFILE PREP</span><button type="button" disabled={!completed.length} onClick={() => storeChecklist([])}><RotateCcw size={13} /> Reset</button></div>{PROFILE_CHECKLIST.map(item => <label key={item.id} className="ah-check-item"><input type="checkbox" checked={completed.includes(item.id)} onChange={() => toggleChecklist(item.id)} /><span className="ah-check-square" aria-hidden="true">{completed.includes(item.id) && <Check size={17} />}</span><span><strong>{item.label}</strong><small>{item.note}</small></span></label>)}<p className="ah-storage-note">{storageAvailable ? "Saved on this device. Nothing is uploaded." : "Browser storage is unavailable; selections last only while this page is open."}</p></div>
        </section>

        <section className="ah-finale" aria-label="Explore AthleteHub"><span className="ah-eyebrow">PUT THE NEXT REP IN MOTION</span><h2>Your game.<br /><em>Your story. Your next move.</em></h2><a href={ATHLETEHUB_URL} target="_blank" rel="noopener noreferrer" className="ah-cta">Explore AthleteHub <ArrowUpRight size={19} /></a><p>athletehub.social <span className="ah-slash">/</span> Profile creation requires sign-in.</p></section>

        <aside className="ah-desk-link"><div><span className="ah-eyebrow">BACK AT THE DESK</span><p>Prep, college, pro — and the DFW people building the next rep.</p></div><a href="/sports-desk">Live Sports Desk & Texas Spotlight <ArrowUpRight size={17} /></a></aside>
        <footer className="ah-footer"><div className="ah-footer-brand"><span>THE NEXT REP</span><p>© 2026 AIR AGENTS LLC.<br />A Cone Drill Builder promotional edition.</p><a href={CONE_DRILL_URL} target="_blank" rel="noopener noreferrer" className="ah-publisher-link"><span>conedrill.com <ArrowUpRight size={13} /></span></a></div><div className="ah-footer-notes"><p>{NEWSLETTER_SOURCE_NOTE} <a href={ATHLETEHUB_URL} target="_blank" rel="noopener noreferrer">Source <ExternalLink size={11} /></a></p><p>Two Nano Banana 2 campaign images depict fictional adults and conceptual interfaces, not product screenshots or athlete/team endorsements.</p><p>This is an interactive web edition, not a sent email. Email clients do not support its JavaScript or 3D interaction.</p></div></footer>
      </div>
      {notice && <div className="ah-notice" role="status">{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss sharing message">×</button></div>}
    </main>
  );
}
