export type Category =
  | "Residential"
  | "Healthcare"
  | "Hospitality"
  | "Commercial"
  | "Interiors"
  | "Renovation"
    | "Landscape";


/** In the order the site shows them (home page cards, filters). */
export const categories: Category[] = [
  "Residential",
  "Healthcare",
  "Hospitality",
  "Commercial",
  "Interiors",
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
 *  - interiors, residential: the studio's own projects (Ruhul Amin Laskar; Bhargav Nath)
 *  - commercial, hospitality: rawpixel public-domain (CC0) photos 5907594, 6041294
 *  - renovation: a 3:2 crop of the studio's own "Bathroom in Progress" site-diary photo (Guwahati)
 *  - landscape: WordPress Photo Directory, CC0, by Mohammed Kateregga (photo 9076a25dca)
 *  - healthcare: the studio's own project (Sultan Hospital, Morigaon)
 *  - all: the site's main house photo (hero.jpeg)
 * To change one, replace the file in public/images/categories/ with another 3:2 photo.
 * The "Home Renovation" project uses the studio's own "Bathroom in Progress" site-diary image
 * (public/images/renovation-site-diary.jpg).
 */
export const categoryImage: Record<Category | "All", { src: string; alt: string }> = {
  Interiors: { src: "/images/categories/interiors.jpg", alt: "Warm-lit kitchen with a breakfast counter, marble backsplash and folding glass doors" },
  Residential: { src: "/images/categories/residential-bhargav.jpg", alt: "Bhargav Nath residence at night: lit balconies with timber soffits and a pergola" },
  Commercial: { src: "/images/categories/commercial.jpg", alt: "Modern office building with a glass and aluminium facade" },
  Hospitality: { src: "/images/categories/hospitality.jpg", alt: "Hotel guest room with twin beds, padded headboards and a large window" },
  Renovation: { src: "/images/categories/renovation-site-diary.jpg", alt: "Bathroom interior mid-renovation: plastered walls, installed tiles, a concealed cistern and a built-in niche in progress" },
  Healthcare: { src: "/images/categories/healthcare.jpg", alt: "Multi-storey hospital building with a blue glass facade" },
  Landscape: { src: "/images/categories/landscape.jpg", alt: "Curved planted bed with a stepping-stone path across a lawn" },
  All: { src: "/images/categories/all.jpg", alt: "Contemporary two-storey house at dusk with pergola planters and a water feature" },
};

/** One photo in a project's gallery. `src` is a Cloudinary URL (or /images/... for built-in photos). */
export type ProjectImage = {
  src: string;
  width: number;
  height: number;
  alt?: string;
  /** Which category this photo shows. Left out: the project's own category. */
  category?: Category;
};

export type Project = {
  slug: string;
  title: string;
  /** The project's main category. The cover photo always belongs to it; gallery photos can be
      tagged with other categories (a house with interiors: Residential + Interiors). */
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

/** Every photo of a project, cover first, each with its category filled in. */
export function projectPhotos(p: Project): (ProjectImage & { category: Category })[] {
  return [
    { src: p.image, width: p.width, height: p.height, alt: p.alt, category: p.category },
    ...(p.gallery ?? []).map((g) => ({ ...g, category: g.category ?? p.category })),
  ];
}

/** The categories a project has photos in: its main category first. */
export function projectCategories(p: Project): Category[] {
  const found = new Set(projectPhotos(p).map((ph) => ph.category));
  return categories.filter((c) => found.has(c)).sort((a, b) => Number(b === p.category) - Number(a === p.category));
}

/** The projects with photos in a category, in the site's project order. */
export const projectsIn = (projects: Project[], c: Category) => {
  const list = projects.filter((p) => projectCategories(p).includes(c));
  const lead = categoryLead[c] ?? [];
  const rank = (p: Project) => (lead.includes(p.slug) ? lead.indexOf(p.slug) : lead.length);
  return list.toSorted((a, b) => rank(a) - rank(b));
};

/** Projects that open a category, in this order (by slug). The rest follow in the admin's order.
    The category's home page card opens the first one. */
const categoryLead: Partial<Record<Category, string[]>> = {
  Residential: [
    "bhargav-nath-rukmini-nagar",
    "moonmi-boruah-duliajan",
    "jintu-borah",
    "bidyut-buragohain-dhemaji",
    "pinki-mani-das-sualkuchi",
    "dr-bp-chakraborty-residence",
    "rajen-rajbonshi-ghoramara",
  ],
  Interiors: [
    "ruhul-amin-laskar-panjabari",
    "lambuk-sumer-shillong",
    "bimal-choudhary-sonapur",
    "bhargav-nath-rukmini-nagar",
    "moonmi-boruah-duliajan",
    "dr-bp-chakraborty-residence",
    "bidyut-buragohain-dhemaji",
  ],
};

/** A project's page, shown for one of its categories: only that category's photos, and
    previous / next stay within the category. */
/** The page listing every project (the "All" card and "View all projects" link go here). */
export const allProjectsHref = "/projects/all";
/** Addresses under /projects/ that are pages of their own, so no project may take them as its slug. */
export const reservedProjectSlugs = ["all", "category"];

export const projectInCategoryHref = (c: Category, slug: string) => `${categoryHref(c)}/${slug}`;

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
