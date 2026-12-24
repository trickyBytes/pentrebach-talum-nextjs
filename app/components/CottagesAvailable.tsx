import type { Cottage } from '../data/cottage';
import { popty } from '../data/popty';
import { llaethdy } from '../data/llaethdy';
import { ROOMS, RoomSvg, type RoomDef } from '../experiments/popty-svg/rooms';
import { LLAETHDY_ROOMS } from '../experiments/popty-svg/llaethdy';

/** Each cottage with the room drawing that sells it best. */
const COTTAGES: { cottage: Cottage; room: RoomDef }[] = [
    { cottage: popty, room: ROOMS.find((r) => r.id === 'sitting')! },
    { cottage: llaethdy, room: LLAETHDY_ROOMS.find((r) => r.id === 'll-conservatory')! },
];

/**
 * Homepage list of the cottages, after the template's "Units Available for Booking":
 * alternating rows of an isometric drawing and the cottage's name, sleeps and rooms.
 */
export default function CottagesAvailable() {
    return (
        <section className="cottages" id="cottages">
            <div className="cottages__wrapper">
                <div className="cottages__heading">
                    <img src="/img/66a8c4268dad82efb9a0c0e7_Intro-2.png" width={50} alt="" />
                    <h2 className="cottages__title">Cottages Available for Booking</h2>
                    <p className="cottages__subtitle">Two stone cottages a short walk from the beach</p>
                    <span className="cottages__line" />
                </div>

                <div className="cottages__list">
                    {COTTAGES.map(({ cottage: c, room }, i) => (
                        <article key={c.slug} className={`cottages__row${i % 2 ? ' cottages__row--flip' : ''}`}>
                            <a href={`/${c.slug}`} className="cottages__drawing" aria-label={`${c.name}: view the cottage`}>
                                <RoomSvg def={room} />
                            </a>
                            <div className="cottages__text">
                                <div className="cottages__name-box">
                                    <p className="cottages__eyebrow">{c.card.eyebrow}</p>
                                    <h3 className="cottages__name"><a href={`/${c.slug}`}>{c.name}</a></h3>
                                    <span className="cottages__line" />
                                </div>
                                <ul className="cottages__rooms">
                                    {c.card.rooms.map((r) => <li key={r}>{r}</li>)}
                                </ul>
                                <p className="cottages__price">
                                    {c.price.amount} <span>· {c.price.period}</span>
                                </p>
                                <a href={`/${c.slug}`} className="cottages__button">view cottage</a>
                            </div>
                        </article>
                    ))}
                </div>

                <div className="cottages__bottom">
                    <span className="cottages__line cottages__line--top" />
                    <p>Questions? <a href="/contact">Get in touch</a></p>
                </div>
            </div>
        </section>
    );
}
