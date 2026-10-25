# CareerPilot Frontend

The CareerPilot frontend is a React and TypeScript application built with Vite.

Run the commands below from the `frontend/` directory.

## Install dependencies

```bash
npm install
```

## Development

```bash
npm run dev
```

The `dev` script runs Vite.

The package also defines the following equivalent command:

```bash
npm start
```

Both `npm run dev` and `npm start` invoke the configured `vite` command.

## Production build

```bash
npm run build
```

The configured `build` script is:

```text
tsc --noEmit && vite build && node postbuild.js
```

The configured pipeline performs TypeScript validation, runs the Vite build,
and then runs [`postbuild.js`](./postbuild.js). The Vite configuration writes
the frontend build output to `frontend/build/`.

The package also defines:

```bash
npm run build:nocheck
```

Its configured command is:

```text
vite build && (vite build --ssr src/entry-server.tsx --outDir build-ssr || echo 'SSR build skipped, using markdown fallback') && node postbuild.js
```

This command runs the Vite build, attempts the configured SSR build into
`build-ssr`, prints the configured message if that SSR command fails, and then
runs `postbuild.js`. This documentation describes configured behavior only; it
does not claim that either build currently succeeds.

## Tests

Run the configured frontend unit-test command:

```bash
npm test
```

This invokes Vitest according to the current package script. Test success is
not asserted by this document.

Run the configured frontend end-to-end command:

```bash
npm run test:e2e
```

The CI-specific end-to-end command is:

```bash
npm run test:e2e:ci
```

## Preview

```bash
npm run preview
```

This invokes `vite preview` for an existing production build. It does not
create the build output.

## Related configuration

- [`package.json`](./package.json) defines frontend dependencies and scripts.
- [`postbuild.js`](./postbuild.js) performs the configured post-build processing.
- [`vite.config.ts`](./vite.config.ts) defines the Vite build output directory.
- [`vercel.json`](./vercel.json) contains frontend Vercel configuration.
- [`../firebase.json`](../firebase.json) configures Firebase Hosting to use
  `frontend/build` as its public directory.
