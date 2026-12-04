# Bundle size measurements

These scripts produce the bundle sizes shown on simple-table.com
(`apps/marketing/src/constants/packageInfo.ts`, `constants/benchmarks.ts`).
Last run: 2026-12-01, Simple Table 4.3.4.

## What the number means

Each figure is the **gzipped JavaScript a library adds to an app**, with the
framework itself (React, Vue, Svelte, Solid, Angular) not counted.

1. Every entry in `entries/` is a tiny app that renders one table with two
   columns and the features that library needs for sort and pagination.
2. It is bundled with esbuild: `bundle`, `minify`, `format: esm`,
   `platform: browser`, `target: es2020`,
   `process.env.NODE_ENV = "production"`, CSS and font files ignored.
3. The output is gzipped with zlib level 9.
4. The matching empty app (`base-react`, `base-vue`, `base-svelte`,
   `base-solid`, `base-vanilla`) is measured the same way and subtracted.

CSS is not included. Simple Table's `styles.css` is about 9 kB gzipped.

Angular libraries are measured with the Angular CLI instead (see below),
because the Angular compiler changes what ends up in the bundle.

## Run it

```bash
cd scripts/bundle-size
npm install --legacy-peer-deps
node build.mjs                 # every entry, or: node build.mjs st-react.jsx base-react.jsx
node react-without-server.mjs  # @simple-table/react with react-dom/server stubbed out
```

Subtract the `base-*` result for the same framework from each library's
`gzip` value.

## Angular

`angular/` holds the component variants used for the Angular figures.

1. `npx @angular/cli@22 new ngapp --minimal --style=css --ssr=false`
2. Install the dependencies from `angular/package.json`.
3. Copy `angular/variants` into the app and run `angular/run.sh`, which swaps
   in each variant and runs `ng build`.
4. Take the "Estimated transfer size" initial total for each variant and
   subtract the `empty` variant (28.3 kB in our run).

## Notes

- `@simple-table/react` 4.3.4 imports `react-dom/server` (for
  `renderToStaticMarkup`), which adds about 62 kB gzipped. Without it the
  React adapter is about 118 kB.
- AG Grid Enterprise is measured with `AllEnterpriseModule` registered.
- Handsontable is measured with all modules registered (`registerAllModules`).
- Element Plus is imported per component (`element-plus/es/components/table`),
  because the root import does not tree-shake.
- Numbers on the site are rounded to the nearest kB.

## Added 2026-12-03

`entries/muix.jsx` measures the `@mui/x-data-grid` 9.19.0 Community DataGrid
(about 243 kB gzipped after subtracting `base-react`). The existing `rdg.jsx`
and `rv.jsx` entries measured about 24 kB (react-data-grid 7.0.0-beta.64) and
about 11 kB (react-virtualized 10.0.2, Table only) the same day.
