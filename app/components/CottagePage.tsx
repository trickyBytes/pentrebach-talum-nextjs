import Image from 'next/image';
import type { ReactNode } from 'react';
import type { Cottage } from '../data/cottage';
import PhotoGallery from './PhotoGallery';
import SmoobuBooking from './SmoobuBooking';
import { cottageGroups } from '../data/booking';
import { RoomSvg, type RoomDef } from '../experiments/popty-svg/rooms';

/**
 * A cottage detail page: hero with price and facts, overview, gallery, room-by-room
 * drawings, amenities and booking. `house` is an optional whole-house drawing shown
 * beside the sleeping list; `rooms` are the per-room vignettes.
 */
export default function CottagePage({ cottage, house, rooms }: { cottage: Cottage; house?: ReactNode; rooms: RoomDef[] }) {
    const p = cottage;
    return (
        <>
            {/* Hero: full-width photo with name, price, key facts and book button (as on the homepage) */}
            <section className="property-hero">
                <Image src={p.heroImage} alt="" fill priority sizes="100vw" className="property-hero__img" />
                <div className="property-hero__content">
                    <h1 className="property-hero__title">{p.name}</h1>
                    <p className="property-hero__tagline">{p.tagline}</p>
                    <div className="hero__price-row">
                        <div className="hero__price-container">
                            <span className="hero__price">{p.price.amount}</span>
                            <span className="hero__currency">{p.price.currency}</span>
                        </div>
                        <a href="#book" className="hero__button">book today!</a>
                    </div>
                    <p className="hero__subtitle">{p.price.period}</p>
                    <ul className="hero__features">
                        {p.facts.map((f, i) => (
                            <li key={f.label} className={`hero__feature${i === p.facts.length - 1 ? ' hero__feature--last' : ''}`}>
                                <img src={f.icon} alt="" width={i === 2 ? 43 : 50} className="hero__feature-icon" />
                                <div className="hero__feature-text">{f.label}<br />{f.detail}</div>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* Overview: text beside the inglenook photo */}
            <section className="property-overview">
                <div className="property-overview__inner">
                    <div className="property-overview__text">
                        <p className="property__eyebrow">{p.overview.eyebrow}</p>
                        <h2 className="property__title">{p.overview.title}</h2>
                        {p.overview.body.map((para) => <p key={para} className="property-overview__para">{para}</p>)}
                    </div>
                    <div className="property-overview__media">
                        <Image src={p.overview.image.src} alt={p.overview.image.alt} fill sizes="(max-width: 767px) 100vw, 50vw" className="property-overview__img" />
                    </div>
                </div>
            </section>

            {/* Photo gallery */}
            <section className="gallery" id="photos">
                <div className="gallery__inner">
                    <div className="property__heading">
                        <p className="property__eyebrow">Gallery</p>
                        <h2 className="property__title">Take a look around</h2>
                    </div>
                    <PhotoGallery photos={p.gallery} />
                </div>
            </section>

            {/* Layout: isometric drawings */}
            <section className="property-layout" id="layout">
                <div className="property-layout__inner">
                    <div className="property__heading">
                        <p className="property__eyebrow">Room by room</p>
                        <h2 className="property__title">How the cottage fits together</h2>
                    </div>
                    <div className={`property-layout__house${house ? '' : ' property-layout__house--no-plan'}`}>
                        {house && <figure className="property-layout__plan">{house}</figure>}
                        <div className="property-layout__sleeping">
                            <h3 className="property-layout__subtitle">Sleeping</h3>
                            <ul className="property-layout__beds">
                                {p.sleeping.map((s) => (
                                    <li key={s.room}><strong>{s.room}</strong><span>{s.beds}</span></li>
                                ))}
                            </ul>
                            <p className="property-layout__note">{p.layoutNote}</p>
                        </div>
                    </div>
                    <ul className="property-layout__rooms">
                        {rooms.map((room) => (
                            <li key={room.id} className="property-layout__room">
                                <RoomSvg def={room} />
                                <h3 className="property-layout__room-name">{room.name}</h3>
                                <p className="property-layout__room-note">{room.note}</p>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* Amenities */}
            <section className="property-amenities">
                <div className="property-amenities__inner">
                    <div className="property__heading">
                        <p className="property__eyebrow">Amenities</p>
                        <h2 className="property__title">What&apos;s in the cottage</h2>
                    </div>
                    <div className="property-amenities__groups">
                        {p.amenities.map((g) => (
                            <div key={g.group} className="property-amenities__group">
                                <h3 className="property-amenities__group-title">{g.group}</h3>
                                <ul className="property-amenities__list">
                                    {g.items.map((item) => <li key={item} className="property-amenities__item">{item}</li>)}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Booking */}
            <section className="property-book" id="book">
                <div className="property-book__inner">
                    <div className="property-book__summary">
                        <p className="property__eyebrow">Book today</p>
                        <h2 className="property__title">Stay at {p.name}</h2>
                        <div className="property-book__price">
                            <span className="property-book__amount">{p.price.amount}</span>
                            <span className="property-book__currency">{p.price.currency}</span>
                        </div>
                        <p className="property-book__period">{p.price.period}</p>
                        <p className="property-book__help">
                            Pick your dates below to see availability, then book and pay online. Questions first? Read the <a href="/faq">FAQ</a> or <a href="/contact">contact us</a>.
                        </p>
                    </div>
                    <SmoobuBooking groups={cottageGroups(cottage.slug)} className="property-book__tool" />
                </div>
            </section>
        </>
    );
}
