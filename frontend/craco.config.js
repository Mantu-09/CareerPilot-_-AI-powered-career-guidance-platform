const { InjectManifest } = require('workbox-webpack-plugin');
const path = require('path');

module.exports = {
  webpack: {
    configure: (webpackConfig, { env }) => {
      // Only inject service worker in production builds
      if (env === 'production') {
        // Remove CRA's default GenerateSW plugin if present
        webpackConfig.plugins = webpackConfig.plugins.filter(
          (plugin) => plugin.constructor.name !== 'GenerateSW'
        );

        // Inject our custom service worker
        webpackConfig.plugins.push(
          new InjectManifest({
            swSrc: path.resolve(__dirname, 'src/service-worker.ts'),
            swDest: 'service-worker.js',
            // Exclude source maps and large chunks from precache
            exclude: [/\.map$/, /asset-manifest\.json$/, /LICENSE/],
            // Increase limit for large JS bundles
            maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          })
        );
      }
      return webpackConfig;
    },
  },
};
