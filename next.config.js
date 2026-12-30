const path = require('path')

// Experiment pages are named page.dev.tsx: routes in `next dev`, left out of the build.
const isDev = process.env.NODE_ENV !== 'production'

/** @type {import('next').NextConfig} */
module.exports = {
    // Static site: `next build` writes plain HTML/CSS/JS to out/, for GCS or S3 + CloudFront.
    output: 'export',
    // Each page becomes <page>/index.html, which bucket website hosting serves for /<page>/.
    trailingSlash: true,
    // No image server on a static host: scripts/optimize-images.mjs pre-makes WebP
    // copies at these widths and app/image-loader.ts points srcset entries at them.
    images: {
        loader: 'custom',
        loaderFile: './app/image-loader.ts',
        deviceSizes: [640, 828, 1080, 1280, 1600, 2048, 2560],
        imageSizes: [256, 384],
    },
    pageExtensions: isDev ? ['dev.tsx', 'tsx', 'ts', 'jsx', 'js'] : ['tsx', 'ts', 'jsx', 'js'],
    sassOptions: {
        includePaths: [path.join(__dirname, 'styles')],
    },
}
