import Image from 'next/image';
import type { ReactNode } from 'react';
import ParallaxGroup from './ParallaxGroup';

const photo = (n: string) => `/img/house-grnds/8702441-Stills-exterior${n}(1).jpg`;

/** Line icons in the style of the template's amenity icons. */
const icon = (paths: ReactNode) => (
    <svg viewBox="0 0 48 48" width={46} height={46} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="grounds__icon">
        {paths}
    </svg>
);

const ICONS = {
    views: icon(<>
        <circle cx={33} cy={13} r={4} />
        <path d="M33 4v2M33 20v2M24 13h2M40 13h2M26.6 6.6l1.4 1.4M38 18l1.4 1.4M39.4 6.6 38 8" />
        <path d="M4 30l9-9 7 6 6-5 8 8" />
        <path d="M4 36c3 0 3-2 6-2s3 2 6 2 3-2 6-2 3 2 6 2 3-2 6-2 3 2 6 2M4 42c3 0 3-2 6-2s3 2 6 2 3-2 6-2 3 2 6 2 3-2 6-2 3 2 6 2" />
    </>),
    gardens: icon(<>
        <path d="M24 44V26M24 32l-6-5M24 29l5-4" />
        <path d="M24 26c-9 0-14-5-14-11 0-5 4-9 8-9 2-3 4-4 6-4s4 1 6 4c4 0 8 4 8 9 0 6-5 11-14 11z" />
        <path d="M6 44h36" />
    </>),
    play: icon(<>
        <path d="M8 44 18 8h12l10 36M14 30h20" />
        <path d="M21 8v14M27 8v14M19 22h10" />
        <circle cx={38} cy={38} r={4} />
    </>),
    parking: icon(<>
        <path d="M7 32v-6l4-9h26l4 9v6a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2zM7 26h34" />
        <circle cx={14} cy={34} r={3} />
        <circle cx={34} cy={34} r={3} />
        <path d="M13 17l2-5h18l2 5" />
    </>),
};

type Tile =
    | { kind: 'photo'; src: string; alt: string }
    | { kind: 'text'; icon: keyof typeof ICONS; title: string; text: string };

/** Checkerboard, row by row: photo / text / photo, text / photo / text, photo / text / photo. */
const TILES: Tile[] = [
    { kind: 'photo', src: photo('06'), alt: 'Looking down over the stone cottages and fields to the sea' },
    { kind: 'text', icon: 'views', title: 'Views', text: 'Over the fields to the sea, with the hills behind' },
    { kind: 'photo', src: photo('16'), alt: 'Picnic table on the lawn under the trees, by the conservatory' },
    { kind: 'text', icon: 'gardens', title: 'Gardens', text: 'Lawns, old trees and stone walls, with a picnic table by the conservatory' },
    { kind: 'photo', src: photo('23'), alt: 'Walled garden with a slate path and an old stone outbuilding' },
    { kind: 'text', icon: 'play', title: 'Play', text: 'A big field for rounders, and slides for the little ones' },
    { kind: 'photo', src: photo('03'), alt: 'Aerial view of the lawns, trees and slides in front of the house' },
    { kind: 'text', icon: 'parking', title: 'Parking', text: 'Off-road parking on the drive, beside the old stone barns' },
    { kind: 'photo', src: photo('25'), alt: 'The drive and the long stone barns under the trees' },
];

/**
 * Homepage "The grounds" section, after the template's "Find the Best Amenities":
 * a checkerboard of photos and short text tiles. Photos drift inside their tiles as
 * the page scrolls (ParallaxGroup).
 */
export default function Grounds() {
    return (
        <section className="grounds" id="amenities">
            <div className="grounds__wrapper">
                <div className="grounds__heading">
                    <p className="grounds__eyebrow">The grounds</p>
                    <h2 className="grounds__title">Gardens, fields and a view of the sea</h2>
                </div>
                <ParallaxGroup>
                <ul className="grounds__grid">
                    {TILES.map((t, i) => (
                        <li key={i} className={`grounds__tile grounds__tile--${t.kind}`}>
                            {t.kind === 'photo' ? (
                                <div className="grounds__parallax" data-parallax>
                                    <Image src={t.src} alt={t.alt} fill sizes="(max-width: 767px) 100vw, 33vw" className="grounds__img" />
                                </div>
                            ) : (
                                <div className="grounds__text">
                                    {ICONS[t.icon]}
                                    <p className="grounds__tile-title">{t.title}</p>
                                    <p className="grounds__tile-text">{t.text}</p>
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
                </ParallaxGroup>
            </div>
        </section>
    );
}
