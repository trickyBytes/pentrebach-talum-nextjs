const path = require('path')

// Experiment pages are named page.dev.tsx: routes in `next dev`, left out of the build.
const isDev = process.env.NODE_ENV !== 'production'

/** @type {import('next').NextConfig} */
module.exports = {
    // Static site: `next build` writes plain HTML/CSS/JS to out/, for GCS or S3 + CloudFront.
    output: 'export',
    // Each page becomes <page>/index.html, which bucket website hosting serves for /<page>/.
    trailingSlash: true,
    // No image optimisation server on a static host.
    images: { unoptimized: true },
    pageExtensions: isDev ? ['dev.tsx', 'tsx', 'ts', 'jsx', 'js'] : ['tsx', 'ts', 'jsx', 'js'],
    sassOptions: {
        includePaths: [path.join(__dirname, 'styles')],
    },
}
