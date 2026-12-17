export const ATHLETEHUB_URL = "https://athletehub.social/";
export const CONE_DRILL_URL = "https://conedrill.com/";
export const NEWSLETTER_SUBJECT = "Your game deserves a home on AthleteHub";
export const NEWSLETTER_PREVIEW = "Bring your bio, highlights, and social presence together. Explore AthleteHub in this Cone Drill Builder spotlight.";
export const NEWSLETTER_TITLE = "AthleteHub Spotlight | The Next Rep — Cone Drill Builder";
export const NEWSLETTER_DESCRIPTION = "Explore AthleteHub profiles, media galleries, and athlete discovery in The Next Rep, a cinematic Cone Drill Builder newsletter.";
export const NEWSLETTER_IMAGES = [
  { src: "/manus-storage/public/athletehub-your-game_798a0346.webp", width: 1920, height: 1072, alt: "AI-generated AthleteHub campaign: fictional sprinter, lime light trails, and Your Game. Your Story. headline." },
  { src: "/manus-storage/public/athletehub-build-presence_bf0caa3a.webp", width: 1920, height: 1288, alt: "AI-generated AthleteHub campaign: fictional adult athlete and coach with conceptual glass profile panels and Build Your Athlete Presence headline." },
] as const;
export const NEWSLETTER_FEATURES = [
  { id: "profile", number: "01", label: "Your profile", title: "A home for your athlete story.", copy: "Bring your bio, stats, highlights, and social presence together in an AthleteHub profile.", action: "Start with the essentials: your sport, position, bio, and current achievements.", href: "https://athletehub.social/register", linkLabel: "Explore profile setup", color: "#aaff00" },
  { id: "media", number: "02", label: "Your highlights", title: "Show the work behind the moment.", copy: "AthleteHub’s media gallery lets athletes showcase photos and videos from their athletic journey.", action: "Choose clear, relevant highlights you have permission to share. Put your strongest moments first.", href: "https://athletehub.social/athletes", linkLabel: "Explore athlete profiles", color: "#67e8f9" },
  { id: "discovery", number: "03", label: "Your visibility", title: "Make your story easier to discover.", copy: "AthleteHub describes a platform for discovery by coaches, scouts, and sponsors. A clear profile helps you present your story.", action: "Keep your information current. Visibility does not guarantee recruitment, representation, or sponsorship.", href: ATHLETEHUB_URL, linkLabel: "Explore AthleteHub", color: "#efc675" },
] as const;
export const PROFILE_CHECKLIST = [
  { id: "bio", label: "Write a short athlete bio", note: "Your sport, position, and what you are working toward." },
  { id: "stats", label: "Gather current stats", note: "Keep dates, context, and the source of your numbers." },
  { id: "highlights", label: "Choose your best highlights", note: "Use only media you have permission to publish." },
  { id: "social", label: "Check your social links", note: "Make sure each public link goes to the right profile." },
] as const;
export const CHECKLIST_STORAGE_KEY = "cone-drill-athletehub-checklist-v1";
export type ProfileChecklistId = typeof PROFILE_CHECKLIST[number]["id"];
export function parseProfileChecklist(value: string | null): ProfileChecklistId[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return PROFILE_CHECKLIST.map(item => item.id).filter(id => parsed.includes(id));
  } catch { return []; }
}
export const NEWSLETTER_SOURCE_NOTE = "Features described on AthleteHub’s public website, checked December 17, 2026. Profile creation requires sign-in. No recruiting or sponsorship outcome is guaranteed.";
