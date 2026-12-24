'use client';
import { useEffect, useId, useRef } from 'react';
import { SMOOBU, smoobuUrl } from '../data/booking';

declare global {
    interface Window {
        BookingToolIframe?: { initialize: (o: { url: string; baseUrl: string; target: string }) => void };
    }
}

let loader: Promise<void> | null = null;

/** Load Smoobu's BookingToolIframe.js once per page session. */
function loadSmoobu(): Promise<void> {
    if (window.BookingToolIframe) return Promise.resolve();
    loader ??= new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = SMOOBU.script;
        s.async = true;
        s.onload = () => resolve();
        s.onerror = () => {
            loader = null;
            reject(new Error('Smoobu booking tool failed to load'));
        };
        document.body.appendChild(s);
    });
    return loader;
}

/**
 * Smoobu's booking tool (availability calendar, prices and checkout), loaded the way
 * Smoobu's embed code does it: their script fetches the iframe markup into the
 * container and keeps the iframe's height in step with its content.
 */
export default function SmoobuBooking({ groups = SMOOBU.groups, className }: { groups?: number[]; className?: string }) {
    const id = `smoobu-${useId().replace(/:/g, '')}`;
    const box = useRef<HTMLDivElement>(null);
    const key = groups.join(',');

    useEffect(() => {
        const el = box.current;
        if (!el || el.dataset.loaded) return;
        el.dataset.loaded = 'true'; // effects run twice in development
        loadSmoobu()
            .then(() => window.BookingToolIframe!.initialize({ url: smoobuUrl(key.split(',').map(Number)), baseUrl: SMOOBU.baseUrl, target: `#${id}` }))
            .catch(() => {
                el.dataset.loaded = '';
                el.innerHTML = `<p class="smoobu__error">The booking calendar didn't load. <a href="https://booking.smoobu.com/9A${SMOOBU.account}">Open it on Smoobu</a>.</p>`;
            });
    }, [id, key]);

    return (
        <div className={className}>
            <div id={id} ref={box} className="smoobu" />
            <noscript>
                <a href={`https://booking.smoobu.com/9A${SMOOBU.account}`}>Open the booking calendar</a>
            </noscript>
        </div>
    );
}
