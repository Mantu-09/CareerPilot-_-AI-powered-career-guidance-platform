const { InjectManifest } = require('workbox-webpack-plugin');
const path = require('path');

module.exports = {
  webpack: {
    configure: (webpackConfig, { env }) => {
      if (env === 'production') {
        // ── Remove ALL service-worker related plugins CRA adds ───────────────
        // Filter by both possible class names across CRA versions
        webpackConfig.plugins = webpackConfig.plugins.filter((plugin) => {
          const name = plugin.constructor.name;
          return name !== 'GenerateSW' && name !== 'InjectManifest';
        });

        // ── Disable source maps to avoid service-worker.js.map conflict ──────
        // CRA's SourceMapDevToolPlugin + InjectManifest both try to emit
        // service-worker.js.map. Setting devtool=false prevents the conflict.
        webpackConfig.devtool = false;

        // ── Also remove SourceMapDevToolPlugin if present ────────────────────
        webpackConfig.plugins = webpackConfig.plugins.filter(
          (plugin) => plugin.constructor.name !== 'SourceMapDevToolPlugin'
        );

        // ── Add our custom InjectManifest ────────────────────────────────────
        webpackConfig.plugins.push(
          new InjectManifest({
            swSrc: path.resolve(__dirname, 'src/sw.js'),
            swDest: 'service-worker.js',
            exclude: [/\.map$/, /asset-manifest\.json$/, /LICENSE/],
            maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          })
        );
      }
      return webpackConfig;
    },
  },
};
