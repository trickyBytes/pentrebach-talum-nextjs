/**
 * Content for the Y Popty cottage page.
 *
 * Facts and price come from the existing site (homepage hero card). Descriptions,
 * captions and the amenities list are drafted from the cottage photos in
 * public/img/popty and should be checked by the owners before going live.
 */

import { ICONS, type Cottage } from './cottage';

const photo = (n: number) => `/img/popty/8702441-Stills-interior${n}(1).jpg`;

export const popty: Cottage = {
  slug: 'popty',
  name: 'Y Popty',
  tagline: 'A stone cottage with an inglenook fire, a short walk from the sea',
  heroImage: photo(39),

  facts: [
    { icon: ICONS.house, label: 'Sleeps 6', detail: '3 bedrooms' },
    { icon: ICONS.bath, label: '1 bathroom', detail: 'Bath with shower' },
    { icon: ICONS.person, label: 'Wood stove', detail: 'In the inglenook' },
  ],

  price: { amount: '£300', currency: 'gbp', period: 'Weekend, 3 nights, Friday to Monday' },

  overview: {
    eyebrow: 'The cottage',
    title: 'Beams, thick stone walls and a fire to come home to',
    body: [
      'Y Popty is a traditional Welsh cottage on the edge of Eryri. Downstairs, one long sitting and dining room runs the length of the house, with whitewashed stone walls, pine beams and a wood-burning stove set into a brick inglenook.',
      'The kitchen has everything for cooking in, and an open pine staircase leads up to three bedrooms: two doubles and a bunk room that children love. The beach is a ten-minute walk away, and Barmouth is ten minutes by car.',
    ],
    image: { src: photo(40), alt: 'The sitting room, with a wood-burning stove in a brick inglenook, a TV and leather sofas' },
  },

  gallery: [
    { src: photo(39), alt: 'Sitting room with leather sofas, red armchair and dining table under pine beams', caption: 'Sitting room' },
    { src: photo(40), alt: 'Brick inglenook with a wood-burning stove and slate hearth', caption: 'Inglenook and stove' },
    { src: photo(41), alt: 'Kitchen with white units, black worktops and a green checkerboard splashback', caption: 'Kitchen' },
    { src: photo(38), alt: 'Hallway with carpeted stairs and a glazed pine door', caption: 'Hall and stairs' },
    { src: photo(42), alt: 'Double bedroom with a white quilt and a cream cast fireplace', caption: 'Bedroom 3, double' },
    { src: photo(36), alt: 'Double bedroom with a pine bed, lilac bedding and floral curtains', caption: 'Bedroom 2, double' },
    { src: photo(35), alt: 'Bunk room with pine bunk beds, wardrobe and chair', caption: 'Bedroom 1, bunks' },
    { src: photo(37), alt: 'Bathroom with a bath, floral shower curtain and exposed stone wall', caption: 'Bathroom' },
  ],

  sleeping: [
    { room: 'Bedroom 1', beds: 'Pine bunk beds (2 singles)' },
    { room: 'Bedroom 2', beds: 'Double bed, facing the window' },
    { room: 'Bedroom 3', beds: 'Double bed, cast-iron fireplace' },
  ],

  layoutNote: 'Downstairs is one long sitting and dining room with the kitchen at the back. Upstairs, the three bedrooms and the bathroom open off the landing.',

  card: {
    eyebrow: 'Sleeps 6 · 3 bedrooms',
    rooms: ['Sitting and dining room', 'Inglenook with a wood stove', 'Kitchen', 'Two double bedrooms', 'Bunk room', 'Bathroom with bath and shower'],
  },

  amenities: [
    {
      group: 'Living',
      items: ['Wood-burning stove in a brick inglenook', 'TV', 'Leather sofas and armchair', 'Dining table', 'Central heating'],
    },
    {
      group: 'Kitchen',
      items: ['Electric cooker with hob and hood', 'Fridge', 'Dishwasher', 'Washing machine'],
    },
    {
      group: 'Sleeping and bathing',
      items: ['Two double bedrooms', 'Bunk room', 'Bed linen and towels', 'Bath with shower over'],
    },
  ],
};
