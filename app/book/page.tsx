import type { Metadata } from 'next';
import SmoobuBooking from '../components/SmoobuBooking';
import { popty } from '../data/popty';
import { llaethdy } from '../data/llaethdy';

export const metadata: Metadata = {
    title: 'Book your stay | Pentrebach Cottages',
    description: 'Check availability and book Y Popty or Llaethdy.',
};

export default function BookPage() {
    return (
        <>
            <section className="page-hero">
                <div className="page-hero__inner">
                    <p className="page-hero__eyebrow">Pentrebach Cottages</p>
                    <h1 className="page-hero__title">Book your stay</h1>
                    <p className="page-hero__text">Pick your dates to see which cottage is free and what it costs, then book and pay online.</p>
                </div>
            </section>

            <section className="book">
                <div className="book__inner">
                    <ul className="book__cottages">
                        {[popty, llaethdy].map((c) => (
                            <li key={c.slug} className="book__cottage">
                                <a href={`/${c.slug}`} className="book__cottage-name">{c.name}</a>
                                <span>{c.card.eyebrow}</span>
                            </li>
                        ))}
                    </ul>
                    <SmoobuBooking className="book__tool" />
                    <p className="book__help">
                        Questions before you book? Read the <a href="/faq">FAQ</a> or <a href="/contact">contact us</a>.
                    </p>
                </div>
            </section>
        </>
    );
}
