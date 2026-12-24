'use client';

import { useState, type FormEvent } from 'react';
import { CONTACT } from '../data/contact';

type Status = 'idle' | 'sending' | 'sent' | 'error' | 'mailto';

/**
 * Contact form for a static site. It posts to a form service (Formspree) that
 * emails the owners; see CONTACT.formEndpoint. With no endpoint configured, it
 * opens the visitor's email app with the message filled in instead.
 */
export default function ContactForm() {
    const [status, setStatus] = useState<Status>('idle');

    async function onSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const form = e.currentTarget;
        const data = new FormData(form);
        const get = (k: string) => String(data.get(k) ?? '').trim();
        const cottage = get('cottage');
        const subject = cottage ? `Website enquiry about ${cottage}` : 'Website enquiry';

        if (!CONTACT.formEndpoint) {
            const lines = [get('message'), '', `Name: ${get('name')}`, `Email: ${get('email')}`];
            if (get('phone')) lines.push(`Phone: ${get('phone')}`);
            if (cottage) lines.push(`Cottage: ${cottage}`);
            window.location.href =
                `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
            setStatus('mailto');
            return;
        }

        data.set('_subject', subject);
        setStatus('sending');
        try {
            const res = await fetch(CONTACT.formEndpoint, {
                method: 'POST',
                body: data,
                headers: { Accept: 'application/json' },
            });
            if (!res.ok) throw new Error(`Form service returned ${res.status}`);
            form.reset();
            setStatus('sent');
        } catch {
            setStatus('error');
        }
    }

    if (status === 'sent') {
        return (
            <div className="contact-form__done" role="status">
                <p className="contact-form__done-title">Thank you, your message is on its way.</p>
                <p>We&rsquo;ll get back to you as soon as we can, usually within a day.</p>
                <button type="button" className="contact-form__again" onClick={() => setStatus('idle')}>
                    Send another message
                </button>
            </div>
        );
    }

    const sending = status === 'sending';

    return (
        <form className="contact-form" onSubmit={onSubmit}>
            <div className="contact-form__row">
                <label className="contact-form__field">
                    <span className="contact-form__label">Name</span>
                    <input className="contact-form__input" name="name" autoComplete="name" required />
                </label>
                <label className="contact-form__field">
                    <span className="contact-form__label">Email</span>
                    <input className="contact-form__input" name="email" type="email" autoComplete="email" required />
                </label>
            </div>
            <div className="contact-form__row">
                <label className="contact-form__field">
                    <span className="contact-form__label">
                        Phone <span className="contact-form__optional">(optional)</span>
                    </span>
                    <input className="contact-form__input" name="phone" type="tel" autoComplete="tel" />
                </label>
                <label className="contact-form__field">
                    <span className="contact-form__label">Cottage</span>
                    <select className="contact-form__input" name="cottage" defaultValue="">
                        <option value="">Either / not sure</option>
                        <option value="Y Popty">Y Popty</option>
                        <option value="Llaethdy">Llaethdy</option>
                    </select>
                </label>
            </div>
            <label className="contact-form__field">
                <span className="contact-form__label">Message</span>
                <textarea className="contact-form__input contact-form__textarea" name="message" rows={6} required />
            </label>
            {/* Spam trap: hidden from people, filled in by bots; Formspree drops those submissions. */}
            <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="contact-form__trap" aria-hidden="true" />

            <div className="contact-form__footer">
                <button type="submit" className="contact-form__button" disabled={sending}>
                    {sending ? 'Sending…' : 'Send message'}
                </button>
                <p className="contact-form__note" aria-live="polite">
                    {status === 'error' && (
                        <>Sorry, your message didn&rsquo;t send. Please try again, or email us at <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.</>
                    )}
                    {status === 'mailto' && (
                        <>Your email app should have opened with your message. If it didn&rsquo;t, email us at <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.</>
                    )}
                    {status === 'idle' && !CONTACT.formEndpoint && 'This opens your email app with your message ready to send.'}
                </p>
            </div>
        </form>
    );
}
