import type { Metadata } from 'next';
import ContactForm from '../components/ContactForm';
import { CONTACT } from '../data/contact';

export const metadata: Metadata = {
    title: 'Contact us | Pentrebach Cottages',
    description: 'Get in touch about Y Popty and Llaethdy, and find your way to Pentrebach in Llwyngwril.',
};

export default function ContactPage() {
    return (
        <>
            <section className="page-hero">
                <div className="page-hero__inner">
                    <p className="page-hero__eyebrow">Pentrebach Cottages</p>
                    <h1 className="page-hero__title">Contact us</h1>
                    <p className="page-hero__text">Questions about the cottages or your stay? Drop us a message and we&rsquo;ll get back to you.</p>
                </div>
            </section>

            <section className="contact">
                <div className="contact__inner">
                    <div className="contact__form-card">
                        <h2 className="contact__title">Drop us a message</h2>
                        <ContactForm />
                    </div>

                    <ul className="contact__cards">
                        <li className="contact__card">
                            <h3 className="contact__card-title">Email us</h3>
                            <p>We&rsquo;ll be in touch as soon as we can.</p>
                            <a href={`mailto:${CONTACT.email}`} className="contact__link">{CONTACT.email}</a>
                        </li>
                        <li className="contact__card">
                            <h3 className="contact__card-title">Find us</h3>
                            <address className="contact__address">
                                {CONTACT.address.map((line) => <span key={line}>{line}</span>)}
                            </address>
                            <a href={CONTACT.directions} className="contact__link" target="_blank" rel="noopener noreferrer">Get directions</a>
                        </li>
                        <li className="contact__card">
                            <h3 className="contact__card-title">Ready to book?</h3>
                            <p>See which dates are free and book online.</p>
                            <a href="/book" className="contact__link">Check availability</a>
                        </li>
                        <li className="contact__card">
                            <h3 className="contact__card-title">Visit the FAQ</h3>
                            <p>Answers to the questions we&rsquo;re asked most.</p>
                            <a href="/faq" className="contact__link">Read the FAQ</a>
                        </li>
                    </ul>
                </div>
            </section>

            <section className="arrival" id="directions">
                <div className="arrival__inner">
                    <div className="arrival__text">
                        <p className="property__eyebrow">Getting here</p>
                        <h2 className="arrival__title">Finding Pentrebach</h2>

                        <h3 className="arrival__subtitle">By car</h3>
                        <p>
                            The entrance to Pentrebach is on the sea side of the road, 40 metres south of the stone
                            bridge in the centre of Llwyngwril, on the A493 between Dolgellau and Tywyn.
                        </p>
                        <p>
                            If you&rsquo;re using a sat nav, our postcode is LL37 2JU, but don&rsquo;t leave the A493
                            until you see our sign, &lsquo;Pentre Bach Holiday Cottages&rsquo;{/* wording as on the sign */}, at the entrance to our drive.
                        </p>

                        <h3 className="arrival__subtitle">By train</h3>
                        <p>
                            Llwyngwril station is only 550 metres from our door, and we&rsquo;re happy to meet you there.
                            If you&rsquo;d rather walk, go through the station car park and turn right up the slight hill
                            to the main road. Turn right along the main road (ignoring a little lane on the right), then
                            turn right at our sign at the entrance to the drive.
                        </p>
                    </div>
                    <div className="arrival__map">
                        <iframe
                            src={CONTACT.mapEmbed}
                            title="Map showing Pentrebach Holiday Cottages in Llwyngwril"
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                        />
                    </div>
                </div>
            </section>
        </>
    );
}
