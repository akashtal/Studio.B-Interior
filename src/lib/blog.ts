// Blog post shape + helpers shared by the site and the admin panel (no Node-only imports here).

export type Post = {
  slug: string;
  title: string;
  /** ISO date the post was first published. */
  date: string;
  updated?: string;
  excerpt: string;
  /** Cover image uploaded in the admin panel (/media/blog/...). */
  cover?: string;
  coverWidth?: number;
  coverHeight?: number;
  /** Blog-card details (all optional): "Journal by Studio.B · <category>", a large subtitle under the
   *  title, a byline such as "A practical guide by Studio.B Architects", and a small label pill
   *  shown on the cover photo (e.g. the photographer or brand). */
  category?: string;
  subtitle?: string;
  byline?: string;
  imageTag?: string;
  /** Post text. Blank line = new paragraph; "## " heading; "### " sub-heading; "- " bullet. */
  body: string;
};

export type PostMeta = Omit<Post, "body">;

/** Suggestions offered for the category field in the admin panel (any text is allowed). */
export const BLOG_CATEGORIES = ["Architecture", "Interiors", "Renovation", "Landscape", "Guides", "Project stories"];

export function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "post"
  );
}

/** Excerpt from the body when the admin leaves it empty. */
export function autoExcerpt(body: string) {
  const text = body
    .split(/\n/)
    .filter((l) => !/^#{2,3}\s/.test(l))
    .join(" ")
    .replace(/^\s*-\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 180 ? `${text.slice(0, 177).replace(/\s+\S*$/, "")}…` : text;
}

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(
    new Date(iso)
  );

// File format: storage/blog/<slug>.md
//   ---
//   {"title": "...", "date": "...", ...}
//   ---
//   body text
export function serializePost({ body, ...meta }: Post) {
  return `---\n${JSON.stringify(meta, null, 2)}\n---\n${body.trim()}\n`;
}

export function parsePost(raw: string): Post | null {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return null;
  try {
    const meta = JSON.parse(m[1]) as PostMeta;
    if (!meta.slug || !meta.title || !meta.date) return null;
    return { ...meta, body: m[2].trim() };
  } catch {
    return null;
  }
}
