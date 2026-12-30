import Wordmark from './Wordmark';

const footerLinks = [
    { label: 'Home',       href: '/'        },
    { label: 'About Us',   href: '/about'   },
    { label: 'FAQ',        href: '/faq'     },
    { label: 'Blog',       href: '/blog'    },
    { label: 'Contact Us', href: '/contact' },
];

export default function Footer() {
    return (
        <footer className="footer">
            <div className="footer__inner">
                <a href="/" className="footer__logo" aria-label="Pentre Bach Holiday Cottages, home">
                    <Wordmark />
                </a>
                <nav className="footer__nav">
                    {footerLinks.map(({ label, href }) => (
                        <a key={href} href={href} className="footer__navlink">
                            {label}
                        </a>
                    ))}
                </nav>
            </div>
            <div className="footer__bottom">
                <span>© {new Date().getFullYear()} Pentrebach Cottages. All rights reserved.</span>
            </div>
        </footer>
    );
}
