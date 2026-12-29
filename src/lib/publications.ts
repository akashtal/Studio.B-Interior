// Press and publication features for the "Featured in" section on the home page, directly below
// Instagram Reels. The live list is managed in the admin panel (/admin/publications) and saved to
// storage/publications.json.

export const MAX_PUBLICATIONS = 40;

export type Publication = {
  id: string;
  /** The feature's own headline, e.g. "10 homes redefining Northeast India's skyline". */
  title: string;
  /** Who published it, e.g. "Architectural Digest India" or "The Assam Tribune". */
  publisher: string;
  /** Link to read the piece. Left out for a print-only feature with nothing to link to. */
  url?: string;
  /** Free text, e.g. "March 2026" or just "2026". */
  date?: string;
  /** Cover uploaded in the admin panel: a screenshot of the article or a magazine cover/spread. */
  cover: string;
  coverWidth: number;
  coverHeight: number;
  createdAt: string;
};

// Used until the first change is saved in the admin panel.
export const seedPublications: Publication[] = [];
