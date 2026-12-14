export type Category =
  | "Interiors"
  | "Residential"
  | "Commercial"
  | "Hospitality"
  | "Renovation"
  | "Landscape";

export const categories: Category[] = [
  "Interiors",
  "Residential",
  "Commercial",
  "Hospitality",
  "Renovation",
  "Landscape",
];

/** One photo in a project's gallery. `src` is a Cloudinary URL (or /images/... for built-in photos). */
export type ProjectImage = {
  src: string;
  width: number;
  height: number;
  alt?: string;
};

export type Project = {
  slug: string;
  title: string;
  category: Category;
  location: string;
  /** Cover photo: the card image and the first photo on the project's page. */
  image: string;
  width: number;
  height: number;
  alt: string;
  /** Shown in the home page "Explore Our Work" preview. */
  featured?: boolean;
  // Details for the project's own page (/projects/<slug>). All optional.
  /** About the project. Blank lines separate paragraphs. */
  description?: string;
  /** e.g. "2024" or "2023–2024" */
  year?: string;
  /** e.g. "3,200 sq ft" */
  area?: string;
  /** e.g. "Architecture, interiors and landscape" */
  scope?: string;
  /** More photos, shown under the cover on the project's page. */
  gallery?: ProjectImage[];
};

export const MAX_GALLERY = 24;

/** The project's description split into paragraphs. */
export function paragraphs(text: string | undefined) {
  return (text ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

// Projects are managed in the admin panel (/admin/projects) and saved to storage/projects.json,
// with their photos on Cloudinary. Nothing is hardcoded here: this empty list is only the
// fallback for a brand-new install before the first project is added.
export const seedProjects: Project[] = [];
