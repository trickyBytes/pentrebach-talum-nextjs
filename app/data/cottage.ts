/** Shape of a cottage page's content (see app/components/CottagePage.tsx). */

export type Photo = { src: string; alt: string; caption: string };

export type Cottage = {
  slug: string;
  name: string;
  tagline: string;
  heroImage: string;
  facts: { icon: string; label: string; detail: string }[];
  price: { amount: string; currency: string; period: string };
  overview: { eyebrow: string; title: string; body: string[]; image: { src: string; alt: string } };
  gallery: Photo[];
  sleeping: { room: string; beds: string }[];
  /** Short paragraph under the sleeping list in the "Room by room" section. */
  layoutNote: string;
  amenities: { group: string; items: string[] }[];
  /** Homepage "Cottages available" card: a short caps line and the rooms, one per line. */
  card: { eyebrow: string; rooms: string[] };
};

export const ICONS = {
  house: '/img/66a8c4268dad82efb9a0c08e_Hero-1.png',
  bath: '/img/66a8c4268dad82efb9a0c0a4_Hero-2.png',
  person: '/img/66a8c4268dad82efb9a0c09b_Hero-3.png',
};
