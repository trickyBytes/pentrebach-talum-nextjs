'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { Photo } from '../data/popty';

/** Photo grid; clicking a photo opens it large in a dialog with previous/next. */
export default function PhotoGallery({ photos }: { photos: Photo[] }) {
    const [open, setOpen] = useState<number | null>(null);
    const dialog = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const d = dialog.current;
        if (!d) return;
        if (open !== null && !d.open) d.showModal();
        if (open === null && d.open) d.close();
    }, [open]);

    const step = (by: number) => setOpen((i) => (i === null ? i : (i + by + photos.length) % photos.length));

    useEffect(() => {
        if (open === null) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'ArrowRight') step(1);
            if (e.key === 'ArrowLeft') step(-1);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    });

    const current = open === null ? null : photos[open];

    return (
        <>
            <ul className="gallery__grid">
                {photos.map((p, i) => (
                    <li key={p.src} className={`gallery__item${i === 0 ? ' gallery__item--wide' : ''}${i === photos.length - 1 ? ' gallery__item--span' : ''}`}>
                        <button type="button" className="gallery__thumb" onClick={() => setOpen(i)} aria-label={`Open photo: ${p.caption}`}>
                            <Image src={p.src} alt={p.alt} fill sizes="(max-width: 767px) 50vw, 25vw" className="gallery__img" />
                            <span className="gallery__caption">{p.caption}</span>
                        </button>
                    </li>
                ))}
            </ul>

            <dialog ref={dialog} className="gallery__dialog" onClose={() => setOpen(null)} onClick={(e) => e.target === dialog.current && setOpen(null)}>
                {current && (
                    <figure className="gallery__figure">
                        <div className="gallery__frame">
                            <Image src={current.src} alt={current.alt} fill sizes="90vw" className="gallery__full" />
                        </div>
                        <figcaption className="gallery__dialog-caption">
                            {current.caption}
                            <span className="gallery__count">{open! + 1} / {photos.length}</span>
                        </figcaption>
                        <button type="button" className="gallery__nav gallery__nav--prev" onClick={() => step(-1)} aria-label="Previous photo">‹</button>
                        <button type="button" className="gallery__nav gallery__nav--next" onClick={() => step(1)} aria-label="Next photo">›</button>
                        <button type="button" className="gallery__close" onClick={() => setOpen(null)} aria-label="Close">×</button>
                    </figure>
                )}
            </dialog>
        </>
    );
}
