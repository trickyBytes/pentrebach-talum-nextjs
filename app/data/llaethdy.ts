/**
 * Content for the Llaethdy cottage page.
 *
 * Sleeps 4 and the price (same as Y Popty) were confirmed by the owners. Room
 * layout is from reference/floor_plan.png (right-hand plans). Descriptions, captions
 * and the amenities list are drafted from the photos in public/img/llaethdy and
 * should be checked by the owners before going live.
 */

import { ICONS, type Cottage } from './cottage';

const photo = (n: number) => `/img/llaethdy/8702441-Stills-interior${n}(1).jpg`;

export const llaethdy: Cottage = {
  slug: 'llaethdy',
  name: 'Llaethdy',
  tagline: 'A snug cottage with a conservatory looking out over the fields to the sea',
  heroImage: photo(34),

  facts: [
    { icon: ICONS.house, label: 'Sleeps 4', detail: 'Double and bunks' },
    { icon: ICONS.bath, label: '1 bathroom', detail: 'With bath' },
    { icon: ICONS.person, label: 'Conservatory', detail: 'Sea views' },
  ],

  price: { amount: '£300', currency: 'gbp', period: 'Weekend, 3 nights, Friday to Monday' },

  overview: {
    eyebrow: 'The cottage',
    title: 'A conservatory for long breakfasts and sunsets',
    body: [
      'Llaethdy is a small stone cottage with a big view. Glazed doors lead from the pine kitchen into the conservatory, where cushioned bench seats on a stone base wrap around the table and look out across the garden and fields to the water.',
      'Downstairs there is a bunk room and a bathroom with a bath. Upstairs is one large room under the eaves: a double bed at one end, and a sofa, armchair and TV at the other, with windows on two sides.',
    ],
    image: { src: photo(32), alt: 'The kitchen, with pine units and glazed doors open to the conservatory' },
  },

  gallery: [
    { src: photo(34), alt: 'Conservatory with cushioned bench seating on a stone base around a pine table, looking out to the garden and fields', caption: 'Conservatory' },
    { src: photo(32), alt: 'Kitchen sink with pine ledged doors, and glazed doors open to the conservatory', caption: 'Kitchen and conservatory doors' },
    { src: photo(33), alt: 'Kitchen with pine units, an electric oven and hob, and a window over the fridge', caption: 'Kitchen' },
    { src: photo(29), alt: 'Upstairs sitting area with a floral sofa and armchair, TV and a small deep-set window', caption: 'Upstairs sitting area' },
    { src: photo(28), alt: 'Double bed with a pine frame, floral armchair, pine wardrobe and two windows', caption: 'Double bedroom' },
    { src: photo(31), alt: 'Bunk room with grey bunk beds, a clothes rail and a mirror on whitewashed stone', caption: 'Bunk room' },
    { src: photo(30), alt: 'Bathroom with a pine-panelled bath, WC and basin', caption: 'Bathroom' },
  ],

  sleeping: [
    { room: 'Bedroom (upstairs)', beds: 'Double bed, with a sofa, armchair and TV' },
    { room: 'Bunk room (downstairs)', beds: 'Bunk beds (2 singles)' },
  ],

  layoutNote: 'Downstairs, the kitchen opens into the conservatory, with the bunk room and the bathroom off it. Upstairs is one big room with windows on two sides.',

  card: {
    eyebrow: 'Sleeps 4 · double and bunks',
    rooms: ['Conservatory with sea views', 'Kitchen', 'Upstairs bedroom with sitting area', 'Bunk room', 'Bathroom with bath'],
  },

  amenities: [
    {
      group: 'Living',
      items: ['Conservatory with bench seating and a dining table', 'Upstairs sitting area with sofa and armchair', 'TV', 'Central heating'],
    },
    {
      group: 'Kitchen',
      items: ['Electric oven and hob', 'Under-counter fridge', 'Kettle and toaster'],
    },
    {
      group: 'Sleeping and bathing',
      items: ['Double bedroom', 'Bunk room', 'Bed linen and towels', 'Bath'],
    },
  ],
};
