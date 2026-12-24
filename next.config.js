const path = require('path')

/** @type {import('next').NextConfig} */
module.exports = {
    // Static site: `next build` writes plain HTML/CSS/JS to out/, for GCS or S3 + CloudFront.
    output: 'export',
    // Each page becomes <page>/index.html, which bucket website hosting serves for /<page>/.
    trailingSlash: true,
    // No image optimisation server on a static host.
    images: { unoptimized: true },
    sassOptions: {
        includePaths: [path.join(__dirname, 'styles')],
    },
}
