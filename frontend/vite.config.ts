import { defineConfig, loadEnv, type UserConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import tsconfigPaths from 'vite-tsconfig-paths';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig(({ mode, isSsrBuild }): UserConfig => {
  // Load ALL env vars (including REACT_APP_* prefix) so we can expose them
  const env = loadEnv(mode, process.cwd(), ['VITE_', 'REACT_APP_']);

  // Build a define map so process.env.REACT_APP_* works in source without renaming
  const processEnvDefines: Record<string, string> = {};
  Object.entries(env).forEach(([key, value]) => {
    processEnvDefines[`process.env.${key}`] = JSON.stringify(value);
  });
  processEnvDefines['process.env.CF_INDEX_COLLEGES'] = JSON.stringify(process.env.CF_INDEX_COLLEGES || 'false');
  processEnvDefines['process.env.CF_PREDICTOR_DATA_READY'] = JSON.stringify(process.env.CF_PREDICTOR_DATA_READY || 'false');
  processEnvDefines['process.env.CF_COLLEGE_TOOLS_READY'] = JSON.stringify(process.env.CF_COLLEGE_TOOLS_READY || 'false');
  processEnvDefines['process.env.ADS_ENABLED'] = JSON.stringify(process.env.ADS_ENABLED || process.env.VITE_ADS_ENABLED || 'false');
  // Also expose PUBLIC_URL for serviceWorkerRegistration.ts
  processEnvDefines['process.env.PUBLIC_URL'] = JSON.stringify('');
  processEnvDefines['process.env.NODE_ENV'] = JSON.stringify(mode === 'production' ? 'production' : 'development');

  return {
    plugins: [
      react(),
      tsconfigPaths(),
      VitePWA({
        strategies: 'injectManifest',
        srcDir: 'src',
        filename: 'sw.js',
        outDir: 'build',
        injectRegister: 'script-defer',
        injectManifest: {
          injectionPoint: undefined,
          // Exclude large files and source maps
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        },
        devOptions: {
          enabled: false,
        },
        manifest: false, // We use our own manifest.json in public/
      }),
      {
        name: 'prioritize-stylesheet-in-head',
        transformIndexHtml: {
          order: 'post',
          handler(html: string) {
            const cssLinks: string[] = [];
            const stripped = html.replace(/\s*<link\b[^>]*rel="stylesheet"[^>]*>\s*/g, (match) => {
              cssLinks.push(match.trim());
              return '\n';
            });
            if (cssLinks.length === 0) return html;
            return stripped.replace(
              /(<script\b[^>]*type="module")/i,
              `${cssLinks.map(l => `    ${l}`).join('\n')}\n    $1`
            );
          },
        },
      },
    ],

    // Make REACT_APP_* env vars available as process.env.REACT_APP_*
    envPrefix: ['VITE_', 'REACT_APP_'],
    define: processEnvDefines,

    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },

    // Match CRA's default dev server port
    server: {
      port: 3000,
      open: true,
      host: true,
    },

    // Match CRA's output directory
    build: {
      outDir: isSsrBuild ? 'build-ssr' : 'build',
      sourcemap: false,
      rollupOptions: isSsrBuild
        ? {}
        : {
            output: {
              manualChunks: {
                // Split vendor chunks for better caching
                'vendor-react': ['react', 'react-dom', 'react-router-dom'],
                'vendor-firebase': ['firebase/app', 'firebase/auth'],
                'vendor-motion': ['framer-motion'],
                'vendor-ui': ['lucide-react', '@headlessui/react'],
                'vendor-markdown': ['react-markdown', 'remark-gfm'],
              },
            },
          },
    },

    // Move public dir reference — Vite reads from public/ by default
    publicDir: 'public',

    // Vitest configuration
    test: {
      globals: true,           // expose describe/it/expect globally (vitest v5 default: false)
      environment: 'node',     // node environment (sanitizeHtml tests need no DOM)
      exclude: [
        '**/node_modules/**',
        '**/dist/**',
        '**/build/**',
        '**/tests/e2e/**',     // Playwright e2e tests — run separately via playwright
        '**/*.spec.ts',        // .spec files are Playwright convention
      ],
    },
  };
});
