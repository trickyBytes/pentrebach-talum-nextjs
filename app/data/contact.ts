/** Contact details, from the current site's contact page. */
export const CONTACT = {
    email: 'cottages@pentrebach.com',
    address: ['Pentre Bach Holiday Cottages', 'Llwyngwril', 'Gwynedd', 'LL37 2JU'],
    /** Google Maps directions from wherever the visitor is. */
    directions: 'https://www.google.com/maps/dir/?api=1&destination=52.665217,-4.085564',
    /** Keyless Google Maps embed centred on the cottages. */
    mapEmbed: 'https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s52.665217,-4.085564!6i14',
    /**
     * Where the contact form posts to. The site is static, so a form service sends
     * the email: a Formspree form URL, e.g. 'https://formspree.io/f/abcdwxyz'.
     * The URL is public by design (it only accepts submissions).
     * Empty: the form falls back to opening the visitor's email app.
     */
    formEndpoint: process.env.NEXT_PUBLIC_CONTACT_FORM_ENDPOINT ?? '',
};
