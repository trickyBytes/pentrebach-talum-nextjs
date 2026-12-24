'use client';
import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Moves every `[data-parallax]` element inside it up or down as it scrolls past,
 * like the template's parallax backgrounds: an image slightly taller than its box
 * drifts against the scroll, so it seems to sit behind the page.
 * Sets `--parallax` from -1 (box entering at the bottom) to 1 (leaving at the top);
 * the CSS turns that into a translate. Off when the user prefers reduced motion.
 */
export default function ParallaxGroup({ children, className }: { children: ReactNode; className?: string }) {
    const root = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = root.current;
        if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const items = Array.from(el.querySelectorAll<HTMLElement>('[data-parallax]'));
        let frame = 0;
        let visible = false;

        const update = () => {
            frame = 0;
            const vh = window.innerHeight;
            items.forEach((item) => {
                const box = (item.parentElement ?? item).getBoundingClientRect();
                const p = (vh / 2 - (box.top + box.height / 2)) / (vh / 2 + box.height / 2);
                item.style.setProperty('--parallax', Math.max(-1, Math.min(1, p)).toFixed(4));
            });
        };
        const onScroll = () => {
            if (visible && !frame) frame = requestAnimationFrame(update);
        };
        const io = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible) onScroll();
        });

        io.observe(el);
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            io.disconnect();
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, []);

    return <div ref={root} className={className}>{children}</div>;
}
