import type { Metadata } from 'next';
import { FAQ_GROUPS } from '../data/faq';

export const metadata: Metadata = {
    title: 'FAQ | Pentrebach Cottages',
    description: 'Answers to common questions about booking and staying at Y Popty and Llaethdy in Llwyngwril.',
};

// FAQPage structured data, so search engines can show the answers
const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_GROUPS.flatMap((g) =>
        g.items.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
    ),
};

export default function FaqPage() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

            <section className="page-hero">
                <div className="page-hero__inner">
                    <p className="page-hero__eyebrow">FAQ</p>
                    <h1 className="page-hero__title">Frequently asked questions</h1>
                    <p className="page-hero__text">Answers to the questions guests ask us most.</p>
                    <a href="/contact/" className="page-hero__button">Contact us</a>
                </div>
            </section>

            <section className="faq">
                <div className="faq__inner">
                    {FAQ_GROUPS.map((group) => (
                        <div key={group.title} className="faq__group">
                            <h2 className="faq__group-title">{group.title}</h2>
                            <div className="faq__items">
                                {group.items.map((item) => (
                                    <details key={item.q} className="faq__item">
                                        <summary className="faq__question">
                                            <span>{item.q}</span>
                                            <span className="faq__icon" aria-hidden="true" />
                                        </summary>
                                        <div className="faq__answer">
                                            <p>{item.a}</p>
                                            {item.link && (
                                                <a href={item.link.href} className="faq__link">{item.link.label}</a>
                                            )}
                                        </div>
                                    </details>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section className="faq-cta">
                <div className="faq-cta__inner">
                    <h2 className="faq-cta__title">Still have a question?</h2>
                    <p className="faq-cta__text">Drop us a message and we&rsquo;ll get back to you.</p>
                    <a href="/contact/" className="faq-cta__button">Contact us</a>
                </div>
            </section>
        </>
    );
}
