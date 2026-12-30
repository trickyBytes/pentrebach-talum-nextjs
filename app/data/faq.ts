/**
 * FAQ content, from the current site's faqs.html (lightly edited).
 * TODO owners: check the figures are still right (deposit, dog charge, shop and pub hours).
 */
export type Faq = {
    q: string;
    a: string;
    link?: { href: string; label: string };
};

export type FaqGroup = { title: string; items: Faq[] };

export const FAQ_GROUPS: FaqGroup[] = [
    {
        title: 'Booking',
        items: [
            {
                q: 'Can I book a cottage for a short break?',
                a: 'Yes. Either cottage can be booked for a short break outside the main school holidays, for a minimum of 2 nights. The booking page shows the price for your dates.',
                link: { href: '/book/', label: 'Check dates and prices' },
            },
            {
                q: 'How much deposit do we have to pay?',
                a: 'We ask for a £60 deposit per cottage for each short break or week. Our terms and conditions have the details.',
            },
            {
                q: 'Do we need to pay for electricity or towels?',
                a: 'No. The price includes all heating, electricity, bed linen and towels.',
            },
        ],
    },
    {
        title: 'Your stay',
        items: [
            {
                q: 'Can we bring our dog with us?',
                a: 'Yes. You can bring one well-behaved dog per cottage, as long as you’re happy to follow a few common-sense rules. We charge £20 per dog per stay.',
            },
            {
                q: 'How do we get into our cottage when we arrive?',
                a: 'Before you arrive, we’ll send you a booking form to fill in, including your expected arrival time. We’ll then email you how to get into your cottage.',
            },
            {
                q: 'Can we arrange a supermarket delivery to the cottages?',
                a: 'Yes. Asda, Morrisons, Iceland and Tesco all deliver to the village. There are good Co-op supermarkets in Tywyn, Barmouth and Dolgellau, a Eurospar in Dolgellau, and an excellent butcher’s in the next village, Fairbourne.',
            },
            {
                q: 'Can we have catering for a special event?',
                a: 'We can put you in touch with a local caterer, who you’d arrange things with directly.',
            },
        ],
    },
    {
        title: 'Getting here and the area',
        items: [
            {
                q: 'How far is it to the sea?',
                a: 'Llwyngwril beach (pebbles with patches of sand) is a 10 to 15 minute walk. There are beautiful sandy beaches a short drive away in either direction.',
            },
            {
                q: 'Can we get to the cottages by public transport?',
                a: 'Yes. Llwyngwril station (a request stop) is 550 metres from the cottages, and local buses run to and from Tywyn and Dolgellau.',
                link: { href: '/contact/#directions', label: 'Directions from the station' },
            },
            {
                q: 'Is there a shop and a pub in the village?',
                a: 'Yes. There’s a small shop and newsagent that sells most essentials, though it’s only open a few hours each day. The village pub, the Garthangharad, is very welcoming and serves food until around 8.30pm most evenings (not Sundays).',
            },
            {
                q: 'How far is it to Snowdon?',
                a: 'Snowdon (Yr Wyddfa) is 42 miles away, about 1 hour 20 minutes’ drive to the car park at the foot of the main paths. To avoid the crowds, why not climb Cadair Idris instead? It’s a beautiful mountain right on our doorstep.',
            },
        ],
    },
];
