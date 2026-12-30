/**
 * The Pentre Bach wordmark ("PENTRE BACH" over a rule and "HOLIDAY COTTAGES"),
 * set in text so it stays sharp at any size and takes the colour of its parent.
 * Matches the nav_logo.png lettering; size it with font-size on .wordmark.
 */
export default function Wordmark({ className = '' }: { className?: string }) {
    return (
        <span className={`wordmark ${className}`.trim()}>
            <span className="wordmark__name">Pentre Bach</span>
            <span className="wordmark__sub">Holiday Cottages</span>
        </span>
    );
}
