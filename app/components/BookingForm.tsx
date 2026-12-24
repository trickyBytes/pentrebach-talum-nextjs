'use client';
import { useState } from 'react';

/**
 * Booking enquiry form, laid out like the template's "Book Today!" form
 * (From Date, To Date, Add a Message). Not connected to anything yet: on submit
 * it says so instead of pretending the enquiry was sent.
 */
export default function BookingForm({ cottage }: { cottage: string }) {
    const [submitted, setSubmitted] = useState(false);

    return (
        <form
            className="booking-form"
            onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
            }}
        >
            <input type="hidden" name="cottage" value={cottage} />
            <div className="booking-form__row">
                <label className="booking-form__field">
                    <span className="booking-form__label">From date</span>
                    <input className="booking-form__input" type="date" name="from" required />
                </label>
                <label className="booking-form__field">
                    <span className="booking-form__label">To date</span>
                    <input className="booking-form__input" type="date" name="to" required />
                </label>
            </div>
            <label className="booking-form__field">
                <span className="booking-form__label">Name</span>
                <input className="booking-form__input" type="text" name="name" autoComplete="name" required />
            </label>
            <label className="booking-form__field">
                <span className="booking-form__label">Email address</span>
                <input className="booking-form__input" type="email" name="email" autoComplete="email" required />
            </label>
            <label className="booking-form__field">
                <span className="booking-form__label">Add a message</span>
                <textarea className="booking-form__input booking-form__input--message" name="message" rows={4} />
            </label>
            <button type="submit" className="booking-form__submit">Send enquiry</button>
            {submitted && (
                <p className="booking-form__notice" role="status">
                    Online enquiries aren&apos;t connected yet. Please get in touch through the contact page.
                </p>
            )}
        </form>
    );
}
