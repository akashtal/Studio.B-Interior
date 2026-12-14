// Instagram reels for the "Spaces in motion" carousel on the home page.
// The live list is managed in the admin panel (/admin/reels) and saved to storage/reels.json.

export const MAX_REELS = 15;

export type Reel = {
  id: string;
  /** Instagram reel link. */
  url: string;
  title?: string;
  /** Thumbnail uploaded in the admin panel (/media/reels/...). */
  poster?: string;
  /** Optional self-hosted .mp4; when set, the player uses it instead of Instagram's player.
   *  Reels added from the Instagram connection get a copy on Cloudinary automatically. */
  video?: string;
  /** Instagram's id for the reel, when it was filled in from the Instagram connection. */
  igId?: string;
  createdAt: string;
};

// Used until the first change is saved in the admin panel.
export const seedReels: Reel[] = [
  ["Df_s07bvP6n", "What makes a home feel designed"],
  ["DfbdefESbfk", "Same room, a different feel"],
  ["DfOnnXRBr3N", "A building that belongs"],
  ["DeT3VseRbfq", "Balcony or terrace?"],
  ["DegP8TnBD6C", "Good design takes time"],
  ["DdlveGGyZGx", "Renovation without starting over"],
].map(([code, title], i) => ({
  id: code,
  url: `https://www.instagram.com/reel/${code}/`,
  title,
  createdAt: new Date(Date.UTC(2026, 10, 1, 0, 0, i)).toISOString(),
}));

const REEL_RE = /instagram\.com\/(?:[\w.]+\/)?(reels?|p|tv)\/([\w-]+)/i;

/** "https://www.instagram.com/reel/ABC123/?igsh=..." -> "ABC123" */
export function reelCode(url: string) {
  return url.match(REEL_RE)?.[2] ?? null;
}

/** "https://www.instagram.com/reel/ABC123/?igsh=..." -> "https://www.instagram.com/reel/ABC123/embed/" */
export function reelEmbedUrl(url: string) {
  const m = url.match(REEL_RE);
  if (!m) return null;
  const kind = m[1].toLowerCase() === "reels" ? "reel" : m[1].toLowerCase();
  return `https://www.instagram.com/${kind}/${m[2]}/embed/`;
}

/** For the small looping preview in a carousel card: a light, silent, shorter version of a
 *  Cloudinary video (Cloudinary makes it on first request). Other URLs are returned unchanged. */
export function previewVideoUrl(url: string) {
  return url.replace(
    /^(https:\/\/res\.cloudinary\.com\/[\w-]+\/video\/upload\/)/,
    "$1c_limit,w_540,q_auto:low,ac_none,du_15/"
  );
}

/** Full-quality playback, sized for a phone-shaped player. Other URLs are returned unchanged. */
export function playerVideoUrl(url: string) {
  return url.replace(/^(https:\/\/res\.cloudinary\.com\/[\w-]+\/video\/upload\/)/, "$1c_limit,w_1080,q_auto/");
}
