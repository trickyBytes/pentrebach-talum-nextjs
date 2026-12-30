import type { Metadata } from "next";
import { Cormorant_Upright, Karla } from 'next/font/google';
import "../styles/main.scss";
import Header from "./components/Header";
import Footer from "./components/Footer";

// Fonts are exposed as CSS variables on <html> and used from SCSS via $font-primary / $font-display
const cormorant = Cormorant_Upright({
  subsets: ["latin"],
  weight: "400",
  variable: '--font-cormorant',
  display: 'swap',
});

const karla = Karla({
  subsets: ["latin"],
  variable: '--font-karla',
  display: 'swap',
});

// Search engines are told to skip the site until launch (copy is still draft).
// At launch, build with NEXT_PUBLIC_ALLOW_INDEXING=true to let them in.
const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true';

export const metadata: Metadata = {
  robots: allowIndexing ? undefined : { index: false, follow: false },
  // Pages set their own title and description; these are the homepage's and the fallback
  title: 'Pentrebach Holiday Cottages | Self-catering cottages in Eryri, by the sea',
  description:
    'Two stone self-catering cottages, Y Popty and Llaethdy, in Llwyngwril on the Eryri (Snowdonia) coast: a short walk from the beach, with Cadair Idris on the doorstep.',
  openGraph: {
    type: 'website',
    siteName: 'Pentrebach Holiday Cottages',
    locale: 'en_GB',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${karla.variable} ${cormorant.variable}`}>
      <body className="container">
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
