# Simple Table for Vue

[![npm version](https://img.shields.io/npm/v/@simple-table/vue.svg)](https://www.npmjs.com/package/@simple-table/vue)
[![npm downloads](https://img.shields.io/npm/dm/@simple-table/vue.svg)](https://www.npmjs.com/package/@simple-table/vue)
[![GitHub stars](https://img.shields.io/github/stars/petera2c/simple-table.svg)](https://github.com/petera2c/simple-table)
[![License](https://img.shields.io/npm/l/@simple-table/vue.svg)](LICENSE)

Simple Table is a lightweight Vue 3 data grid. Free and MIT licensed, with optional paid support from the people who build it. Use Vue components for cells, headers, and footers.

**[Live demos](https://www.simple-table.com/examples?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue) · [Docs](https://www.simple-table.com/docs/quick-start?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue) · [Why it is MIT again](https://www.simple-table.com/blog/simple-table-is-mit-licensed?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)**

<div align="center">
  <img src="https://github.com/petera2c/simple-table-marketing/blob/main/src/assets/infrastructure-light.png?raw=true" alt="Simple Table Infrastructure Dashboard" width="800" />
</div>

## Framework Support

Simple Table is available for the most popular frameworks:

| Framework      | Package                                                                        | Version                                                                                                               |
| -------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| **Vanilla JS** | [`simple-table-core`](https://www.npmjs.com/package/simple-table-core)         | [![npm](https://img.shields.io/npm/v/simple-table-core.svg)](https://www.npmjs.com/package/simple-table-core)         |
| **React**      | [`@simple-table/react`](https://www.npmjs.com/package/@simple-table/react)     | [![npm](https://img.shields.io/npm/v/@simple-table/react.svg)](https://www.npmjs.com/package/@simple-table/react)     |
| **Vue 3**      | [`@simple-table/vue`](https://www.npmjs.com/package/@simple-table/vue)         | [![npm](https://img.shields.io/npm/v/@simple-table/vue.svg)](https://www.npmjs.com/package/@simple-table/vue)         |
| **Svelte**     | [`@simple-table/svelte`](https://www.npmjs.com/package/@simple-table/svelte)   | [![npm](https://img.shields.io/npm/v/@simple-table/svelte.svg)](https://www.npmjs.com/package/@simple-table/svelte)   |
| **Solid**      | [`@simple-table/solid`](https://www.npmjs.com/package/@simple-table/solid)     | [![npm](https://img.shields.io/npm/v/@simple-table/solid.svg)](https://www.npmjs.com/package/@simple-table/solid)     |
| **Angular**    | [`@simple-table/angular`](https://www.npmjs.com/package/@simple-table/angular) | [![npm](https://img.shields.io/npm/v/@simple-table/angular.svg)](https://www.npmjs.com/package/@simple-table/angular) |

## Quick Start

```bash
npm install @simple-table/vue
```

**Peer dependencies:** `vue >=3.0.0` (works with Nuxt 3+ and Vite-based Vue apps)

**[Follow our Quick Start Guide](https://www.simple-table.com/docs/quick-start?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** for step-by-step instructions and live examples.

## Building with Vue

- First-class `<script setup>` and Composition API ergonomics — `ref`, `reactive`, `computed`, and `watch` work the way you expect
- Use Vue components for cell renderers, header renderers, footer renderers, and more
- Custom cells stay in the host tree, so `provide` / `inject` works. Named slots `#cell-status`, `#header-status`, `#empty`, `#footer`, `#loading`, and `#error` are supported
- Listen with `@sort-change` or keep passing `onSortChange`. Both still work
- Access the imperative `TableAPI` via a template ref for sorting, filtering, pagination, export, and more
- Types and APIs are exported from this package; works with Vite, Nuxt 3+, and `<script setup lang="ts">`

## Features

### Column Features

- **[Column Sorting](https://www.simple-table.com/docs/column-sorting?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Sort data by any column in ascending or descending order
- **[Column Filtering](https://www.simple-table.com/docs/column-filtering?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Filter data with built-in text, number, and date filters
- **[Column Resizing](https://www.simple-table.com/docs/column-resizing?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Drag column borders to resize on the fly
- **[Column Pinning](https://www.simple-table.com/docs/column-pinning?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Pin important columns to the left or right
- **[Column Reordering](https://www.simple-table.com/docs/column-reordering?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Drag and drop columns to rearrange
- **[Column Visibility](https://www.simple-table.com/docs/column-visibility?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Show or hide columns dynamically
- **[Column Alignment](https://www.simple-table.com/docs/column-alignment?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Align content left, center, or right
- **[Column Selection](https://www.simple-table.com/docs/column-selection?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Select entire columns for bulk operations
- **[Nested Headers](https://www.simple-table.com/docs/nested-headers?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Create multi-level header hierarchies
- **[Collapsible Columns](https://www.simple-table.com/docs/collapsible-columns?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Expand and collapse column groups

### Row Features

- **[Row Selection](https://www.simple-table.com/docs/row-selection?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Select single or multiple rows with checkboxes
- **[Row Grouping](https://www.simple-table.com/docs/row-grouping?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Group and organize rows by any column
- **[Nested Tables](https://www.simple-table.com/docs/nested-tables?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Hierarchical data with independent columns per nesting level
- **[Aggregate Functions](https://www.simple-table.com/docs/aggregate-functions?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Calculate Sum, Average, Count, and more
- **[Pivot Tables](https://www.simple-table.com/docs/pivot?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Matrix pivots with row/column dimensions, aggregations, and totals
- **[Row Height](https://www.simple-table.com/docs/row-height?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Customize row height for optimal display

### Cell Features

- **[Cell Editing](https://www.simple-table.com/docs/cell-editing?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Edit cells inline with custom editors
- **[Cell Highlighting](https://www.simple-table.com/docs/cell-highlighting?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Highlight cells based on conditions
- **[Cell Renderer](https://www.simple-table.com/docs/cell-renderer?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Custom cell rendering for any data type
- **[Value Formatter](https://www.simple-table.com/docs/value-formatter?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Format cell values for display without changing the underlying data
- **[Chart Columns](https://www.simple-table.com/docs/chart-columns?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Inline bar and line/area charts in cells
- **[Cell Clicking](https://www.simple-table.com/docs/cell-clicking?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Handle cell click events with ease

### Advanced Features

- **[Quick Filter](https://www.simple-table.com/docs/quick-filter?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Global search across all columns with simple or smart modes
- **[Pagination](https://www.simple-table.com/docs/pagination?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Server-side and client-side pagination support
- **[Infinite Scroll](https://www.simple-table.com/docs/infinite-scroll?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Fetch and display data as you scroll, with row and column virtualization
- **[Live Updates](https://www.simple-table.com/docs/live-updates?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Real-time data updates and websocket integration
- **[CSV Export](https://www.simple-table.com/docs/csv-export?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - One-click CSV download of grid data
- **[Animations](https://www.simple-table.com/docs/animations?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Smooth FLIP animations for sort, reorder, and visibility changes
- **[Header Renderer](https://www.simple-table.com/docs/header-renderer?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Custom header rendering for advanced layouts
- **[Footer Renderer](https://www.simple-table.com/docs/footer-renderer?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Custom footer rendering for summaries and controls
- **[Programmatic Control](https://www.simple-table.com/docs/programmatic-control?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Control sorting, filtering, selection, and more via the TableAPI

### Customization

- **[Themes](https://www.simple-table.com/docs/themes?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Apply built-in themes or create your own
- **[Custom Icons](https://www.simple-table.com/docs/custom-icons?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)** - Replace default icons with your own

## Examples

See Simple Table in action across different industries:

<div align="center">

**[CRM Leads](https://www.simple-table.com/examples/crm?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)**

<br />
<br />

[<img src="https://github.com/petera2c/simple-table-marketing/blob/main/src/assets/crm-light.png?raw=true" alt="CRM Leads" width="800">](https://www.simple-table.com/examples/crm?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)

**[Infrastructure](https://www.simple-table.com/examples/infrastructure?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)**

[<img src="https://github.com/petera2c/simple-table-marketing/blob/main/src/assets/infrastructure-light.png?raw=true" alt="Infrastructure Dashboard" width="800">](https://www.simple-table.com/examples/infrastructure?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)

<br />
<br />

**[HR Dashboard](https://www.simple-table.com/examples/hr?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)**

[<img src="https://github.com/petera2c/simple-table-marketing/blob/main/src/assets/HR-dark.png?raw=true" alt="HR Dashboard" width="800">](https://www.simple-table.com/examples/hr?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)

<br />
<br />

**[Manufacturing](https://www.simple-table.com/examples/manufacturing?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)**

[<img src="https://github.com/petera2c/simple-table-marketing/blob/main/src/assets/manufacturing-light.png?raw=true" alt="Manufacturing Dashboard" width="800">](https://www.simple-table.com/examples/manufacturing?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)

</div>

## Resources

- **Website**: [simple-table.com](https://www.simple-table.com/?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)
- **Documentation**: [Complete Documentation](https://www.simple-table.com/docs/installation?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)

## Pricing

The library is free under the MIT license. Anyone can use it. Pay only if you want support.

### FREE

**$0**

The full library, MIT licensed. Use it in any product.

### PRO

**$850/month**

Support and bug fixes. The license stays MIT. You are paying for help, not for permission to use the library.

### ENTERPRISE

**Contact us**

Custom help, depending on what you need.

**[View Detailed Pricing](https://www.simple-table.com/pricing?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)**

## Community & Support

Join our growing community to ask questions or share feedback:

- **Discord**: [Join us on Discord](https://discord.gg/RvKHCfg3PC)
- **GitHub**: [Report bugs or suggest features](https://github.com/petera2c/simple-table/issues)

## License

**MIT License**

Simple Table is MIT licensed. Anyone can use, modify, and distribute it. See [LICENSE](LICENSE).

Paid plans are for support, not a separate software license. Support terms are in [EULA.txt](../core/EULA.txt).

**[View Detailed Pricing & Licensing](https://www.simple-table.com/pricing?utm_source=npm&utm_medium=readme&utm_campaign=simple-table-vue)**
