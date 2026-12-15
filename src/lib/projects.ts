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

/** The address part for a category's page: /projects/category/<slug>. */
export const categorySlug = (c: Category) => c.toLowerCase();
export const categoryFromSlug = (slug: string) => categories.find((c) => categorySlug(c) === slug);
export const categoryHref = (c: Category) => `/projects/category/${categorySlug(c)}`;

/**
 * Home page category cards: one checked photo per category, each saved at exactly 3:2 (the card's
 * shape) so the card shows the whole photo. Sources:
 *  - interiors, residential: the studio's own projects (Ruhul Amin Laskar; Rajen Rajbonshi)
 *  - commercial, hospitality, renovation: rawpixel public-domain (CC0) photos 5907594, 6041294, 6019459
 *  - landscape: WordPress Photo Directory, CC0, by Mohammed Kateregga (photo 9076a25dca)
 *  - all: the site's main house photo (hero.jpeg)
 * To change one, replace the file in public/images/categories/ with another 3:2 photo.
 */
export const categoryImage: Record<Category | "All", { src: string; alt: string }> = {
  Interiors: { src: "/images/categories/interiors.jpg", alt: "Warm-lit kitchen with a breakfast counter, marble backsplash and folding glass doors" },
  Residential: { src: "/images/categories/residential.jpg", alt: "Contemporary three-storey house at dusk with lit balconies and a car porch" },
  Commercial: { src: "/images/categories/commercial.jpg", alt: "Modern office building with a glass and aluminium facade" },
  Hospitality: { src: "/images/categories/hospitality.jpg", alt: "Hotel guest room with twin beds, padded headboards and a large window" },
  Renovation: { src: "/images/categories/renovation.jpg", alt: "Paint rollers, brushes and masking tape laid out for redecorating" },
  Landscape: { src: "/images/categories/landscape.jpg", alt: "Curved planted bed with a stepping-stone path across a lawn" },
  All: { src: "/images/categories/all.jpg", alt: "Contemporary two-storey house at dusk with pergola planters and a water feature" },
};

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
