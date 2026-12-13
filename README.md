# XML.view

<!--
  File: README.md
  Desc: Introduces XML.view and documents its usage and setup.
  Deps: None.
  Copyright (c) 2026 Andrés Trujillo [Mateus] byUwUr
-->

Search an XML tree by element, attribute or namespace.

[Live playground](https://xml.byuwur.co/) · [HTML quick start](#quick-start) · [npm and frameworks](#npm-and-frameworks)

![XML.view preview](prev.jpg)

## Index

1. [Quick start](#quick-start)
2. [Try it](#try-it)
3. [Downloads](#downloads)
4. [API and options](#api-and-options)
5. [Themes](#themes)
6. [Checks and releases](#checks-and-releases)
7. [Related projects](#related-projects)
8. [License](#license)

## Quick start

### <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/html5/html5-original.svg" width="18" alt="" /> HTML

```html
<link href="https://cdn.jsdelivr.net/gh/byuwur/xml.view@latest/xml.min.css" rel="stylesheet" />
<script src="https://cdn.jsdelivr.net/gh/byuwur/xml.view@latest/xml.min.js" defer></script>
<div id="viewer" data-theme="light"></div>
<script>
  document.addEventListener("DOMContentLoaded", () => {
    const xml = '<catalog xmlns:app="urn:example"><app:item id="1"><![CDATA[<raw> text]]></app:item></catalog>';
    byXMLviewer(document.getElementById("viewer"), xml, { search: true });
  });
</script>
```

Pin a published tag in place of `@latest` for a fixed version.

### Offline use and Content Security Policy

The renderer loads no remote scripts, fonts, or styles. Local library files work without a CDN, including in a `file://` host. Host optional `xml.themes.css` locally for extra palettes. The online playground and exported CDN starter still require internet access; a local starter requires all referenced files beside it. Playground fetches and clipboard permissions remain subject to browser restrictions.

Allow the script and style origins in your CSP. Authorize inline initialization and custom theme CSS separately, or move them into local files. The controls use static HTML templates and do not support enforced Trusted Types.

### npm and frameworks

Use plain JavaScript, a web component or an adapter for React, Vue, Svelte, Angular or Solid.

```sh
npm install @byuwur/xml.view
```

The examples import the base stylesheet. Add `@byuwur/xml.view/themes.css` for optional palettes. The package uses modern ES modules with top-level await. Mount it on the client. The browser uses the first loaded copy of this library’s classic global.

| Entry                                 | Verified consumer versions                                               |
| ------------------------------------- | ------------------------------------------------------------------------ |
| Vanilla JS and native custom elements | Modern browsers with ES modules and top-level await. No framework peer.  |
| React                                 | 16.8.0 through 19.x (hooks)                                              |
| Vue                                   | 2.7.16, or 3.0.3 through 3.x (component instance exposure)               |
| Svelte                                | 5.59.0 through 5.x (component source and compiled client/server entries) |
| Solid                                 | 1.5.0 through 1.x (typed package exports)                                |
| Angular core                          | 21.2.26 through 22.x (partially compiled with Angular 21.2.26)           |

Optional peers use minimum versions only. Check the table for Vue 3 compatibility. Solid 2.0.5 lacks the required exports. TypeScript consumers need a resolver that understands package exports and `.d.mts`. The early React, Vue and Solid boundaries were checked with TypeScript 4.7.4 and NodeNext resolution. Preact/compat, Next.js, Nuxt, SvelteKit and Astro are application recipes.

<details>
<summary><img src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/javascript/javascript-original.svg" width="18" alt="" /> Vanilla JS</summary>

`src/main.js`

```javascript
import { createInstance } from "@byuwur/xml.view";
import "@byuwur/xml.view/style.css";

const host = document.createElement("div");
document.body.append(host);
const view = createInstance(host, "<item>Example</item>");
await view.ready;
// Call view.update(value, options) for changes and view.destroy() on unmount.
```

</details>

<details>
<summary><img src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/react/react-original.svg" width="18" alt="" /> React</summary>

`src/App.jsx`

```jsx
import React from "react";
import XMLview from "@byuwur/xml.view/react";
import "@byuwur/xml.view/style.css";

export default function App() {
  const value = "<item>Example</item>";
  return <XMLview value={value} />;
}
```

</details>

<details>
<summary><img src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/angular/angular-original.svg" width="18" alt="" /> Angular</summary>

`src/main.ts`

```typescript
import { Component } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import XMLview from "@byuwur/xml.view/angular";
import "@byuwur/xml.view/style.css";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [XMLview],
  template: '<XMLview [value]="value" />'
})
class App {
  value = "<item>Example</item>";
}

bootstrapApplication(App).catch(console.error);
```

</details>

<details>
<summary><img src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/vuejs/vuejs-original.svg" width="18" alt="" /> Vue</summary>

`src/App.vue`

```vue
<script setup>
import XMLview from "@byuwur/xml.view/vue";
import "@byuwur/xml.view/style.css";

const value = "<item>Example</item>";
</script>

<template>
  <XMLview :value="value" />
</template>
```

</details>

<details>
<summary><img src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/svelte/svelte-original.svg" width="18" alt="" /> Svelte</summary>

`src/App.svelte`

```svelte
<script>
  import XMLview from "@byuwur/xml.view/svelte";
  import "@byuwur/xml.view/style.css";

  const value = "<item>Example</item>";
</script>

<XMLview {value} />
```

</details>

<details>
<summary><img src="https://github.com/solidjs.png?size=48" width="18" alt="" /> Solid</summary>

`src/App.jsx`

```jsx
import XMLview from "@byuwur/xml.view/solid";
import "@byuwur/xml.view/style.css";

export default function App() {
  const value = "<item>Example</item>";
  return <XMLview value={value} />;
}
```

</details>

<details>
<summary><img src="https://cdn.jsdelivr.net/gh/preactjs/preact-www@f934b07c6929c03bc72701a9c141afdacfed481e/src/assets/app-icon.png" width="18" alt="" /> Preact</summary>

Use a Preact project with `@preact/preset-vite`, which aliases React to `preact/compat`.

`src/app.jsx`

```jsx
import React from "react";
import XMLview from "@byuwur/xml.view/react";
import "@byuwur/xml.view/style.css";

export function App() {
  const value = "<item>Example</item>";
  return <XMLview value={value} />;
}

export default App;
```

</details>

<details>
<summary><img src="https://assets.vercel.com/image/upload/v1662130559/nextjs/Icon_dark_background.png" width="18" alt="" /> Next.js</summary>

`app/page.jsx`

```jsx
"use client";

import React from "react";
import XMLview from "@byuwur/xml.view/react";
import "@byuwur/xml.view/style.css";

export default function App() {
  const value = "<item>Example</item>";
  return <XMLview value={value} />;
}
```

</details>

<details>
<summary><img src="https://cdn.jsdelivr.net/gh/nuxt/nuxt.com@1f83e35d457732b156cc3be1a6f0c726c1496220/public/icon.png" width="18" alt="" /> Nuxt</summary>

`app/app.vue`

```vue
<script setup>
import XMLview from "@byuwur/xml.view/vue";
import "@byuwur/xml.view/style.css";

const value = "<item>Example</item>";
</script>

<template>
  <XMLview :value="value" />
</template>
```

</details>

<details>
<summary><img src="https://cdn.jsdelivr.net/gh/sveltejs/svelte.dev@7fb7bc77f670eab419ca992eccc2b8d7b01138f6/apps/svelte.dev/static/favicon.png" width="18" alt="" /> SvelteKit</summary>

`src/routes/+page.svelte`

```svelte
<script>
  import XMLview from "@byuwur/xml.view/svelte";
  import "@byuwur/xml.view/style.css";

  const value = "<item>Example</item>";
</script>

<XMLview {value} />
```

</details>

<details>
<summary><img src="https://github.com/withastro.png?size=48" width="18" alt="" /> Astro</summary>

`src/pages/index.astro`

```astro
---
import { XMLview } from "@byuwur/xml.view/element";
import "@byuwur/xml.view/style.css";
---

<XMLview value={"<item>Example</item>"} />
<script>
  import { defineElement } from "@byuwur/xml.view/element";
  defineElement();
</script>
```

</details>

<details>
<summary><img src="https://cdn.jsdelivr.net/gh/webcomponents/webcomponents-icons@9e5e637a1951c1e27dd06ca7076fb28ced4e8f77/logo/logo_48x48.png" width="18" alt="" /> Web Components</summary>

The native HTML tag is `<by-xml-view>`. `defineElement()` registers it and returns its constructor.

`src/main.js`

```javascript
import { defineElement } from "@byuwur/xml.view/element";
import "@byuwur/xml.view/style.css";

const XMLview = defineElement();
const element = new XMLview();
element.value = "<item>Example</item>";
document.body.append(element);
```

</details>

## Try it

[Playground](https://xml.byuwur.co/)

The library contains no tracking. The [privacy policy](https://byuwur.co/privacy/dotview) and [cookie policy](https://byuwur.co/cookies/dotview) apply only to the hosted landing page and playground.

Open [index.html](index.html) locally. Its host assets use the network. Exported starters use the default settings. The playground accepts local files up to 6 MiB.

## Downloads

[ZIP](https://github.com/byuwur/xml.view/releases/latest/download/xml.view.zip) · [Minified ZIP](https://github.com/byuwur/xml.view/releases/latest/download/xml.view.minified.zip)

## API and options

1. [Input and API](#input-and-api)
2. [XML options and limits](#xml-options-and-limits)
3. [Shared controls and lifecycle](#shared-controls-and-lifecycle)

### Input and API

`byXMLviewer(element, xml?, options?)` accepts a string; omitted input uses the target's text. Empty/whitespace-only input displays an empty state. Malformed or oversized input displays an error and resolves `ready` false.

A source string beginning with `https://`, `http://`, `/`, `./`, or `../` and containing no whitespace loads a file. Use `{ url: "example.xml" }` for a bare filename. To display a URL string literally, pass `{ sourceType: "text" }` in the options.

```javascript
const viewer = byXMLviewer(target, "./example.xml");
await viewer.ready;
```

Relative URLs resolve against the page. Cross-origin files require CORS. A failed or superseded load resolves `ready` to `false`. Remote files are limited to 6 MiB each.

`byXMLviewer.parse(xml)` uses the browser's XML parser and returns a detached XMLDocument, or null for empty input. It shares the renderer's parser and limits. Invalid input throws `TypeError`, `SyntaxError`, or `RangeError`.

Names retain namespace prefixes and declarations. Attribute values and character references are decoded. Node copy includes descendants and uses XMLSerializer, so quotes, entities, and empty-element formatting may differ from the source. Main Copy preserves the original source.

Copy value uses an element's textContent or a leaf's nodeValue. The XML declaration is displayed separately and excluded from node-search counts.

DTDs/DOCTYPE declarations, including internal/external entities, are rejected. Standard XML entities and numeric references are supported; declaration-like text in comments/CDATA stays ordinary data. Nodes are never imported into the page, and scripts, styles, or external resources are not activated.

Parse errors use the browser’s native report. Ordinary nested `parsererror` elements are allowed.

### XML options and limits

| Option           | Default | Behavior                                                                                                                                                                                                       |
| ---------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `collapsible`    | `true`  | Show disclosure controls; false keeps every node expanded.                                                                                                                                                     |
| `collapsed`      | `false` | Initially close element disclosures.                                                                                                                                                                           |
| `showWhitespace` | `false` | Include whitespace-only text nodes. Significant text spacing is always retained.                                                                                                                               |
| `search`         | `false` | Case-insensitive substring search over node names, attribute names/values, and leaf values. Show matching nodes and their ancestor paths, expanded. Clearing the search restores the previous expansion state. |
| `copyNodes`      | `false` | Show node copy buttons, including collapsed descendants.                                                                                                                                                       |

Expand/collapse affects displayed elements only. Filtering leaves source XML unchanged. Mixed text and elements keep document order; indentation is for navigation.

Limits: 2 million input characters, 50,000 document nodes (including whitespace), and 256 nesting levels. DOMParser and indexing are synchronous; DOM creation yields every 100 visible nodes and search every 1,000 records. Closed branches remain in the DOM, so large documents can consume substantial memory. Re-rendering or a new search cancels obsolete DOM work.

### Shared controls and lifecycle

| Option             | Default             | Behavior                                                                                                                                                   |
| ------------------ | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `animations`       | `true`              | Animate controls, disclosures and theme backgrounds. Overrides the system motion preference.                                                               |
| `appearAnimation`  | `false`             | Fade the viewer in on each render when `animations` is enabled. Initial rendering remains immediate by default.                                            |
| `toolbar`          | `true`              | Show the viewer header; secondary tools are configured separately.                                                                                         |
| `credits`          | `true`              | Show attribution in the header.                                                                                                                            |
| `displayContainer` | `true`              | Show the content panel frame and inner horizontal padding. `false` also hides status information.                                                          |
| `statusBar`        | `true`              | Show counts and metadata when `displayContainer` is true. With `statusBar: false`, loading and empty results remain visible; errors always remain visible. |
| `expandCollapse`   | `false`             | Show Expand all / Collapse all.                                                                                                                            |
| `copyValues`       | `false`             | Show copy-value buttons, independently of copyNodes.                                                                                                       |
| `theme`            | Container           | Initial `"light"` or `"dark"` mode class.                                                                                                                  |
| `palette`          | Container or GitHub | Initial `data-theme` palette, including custom CSS names.                                                                                                  |
| `fontSize`         | Container           | Number in rem or a CSS size such as `"1.25em"` or `"20px"`; bounded to `0.5rem`-`3rem`.                                                                    |
| `themeToggle`      | `true`              | Show the theme toggle.                                                                                                                                     |
| `fontSizeControls` | `true`              | Show text-size controls.                                                                                                                                   |
| `copyButton`       | `true`              | Show full source copy button.                                                                                                                              |
| `controlsSize`     | `"regular"`         | `"xs"` (0.5rem), `"small"` (0.7rem), `"regular"` (0.875rem), `"large"` (1rem), or `"xl"` (1.25rem); invalid values use `"regular"`.                        |
| `controlsCompact`  | `true`              | Keep credits beside controls; `false` stacks them. Wraps as needed.                                                                                        |
| `controlsPosition` | `"top"`             | Sticky `"top"` or `"bottom"` toolbar; invalid values use `"top"`.                                                                                          |

The controller exposes `ready`, `setOptions(changes)`, and `destroy()`. `ready` resolves `true` after initial rendering, or `false` on a displayed data error or cancellation. Invalid targets/options can throw synchronously.

`ready` describes the initial render only; it does not track later searches or disclosure changes.

```javascript
const viewer = byXMLviewer(target, xml, { search: true });
const rendered = await viewer.ready; // false on data errors or cancellation.
viewer.destroy(); // Call when the host panel is removed.
```

Re-rendering disposes the previous instance. `destroy()` cancels pending work and clears the target only if the instance still owns it. Duplicate script loads preserve the API. Read its version with `byXMLviewer.VERSION`.

Input is displayed as text, never executed. Style `.byXMLdocument` with `--by-view-bg`, `--by-view-text`, `--by-view-muted`, `--by-view-border`, `--by-view-accent`, `--by-view-alt`, `--by-view-string`, and `--by-view-literal`. The container uses system-ui; source/tree content uses monospace. Override the class or target's inline font/size as needed.

Copy requires clipboard permission in a secure context.

Requires a modern browser with async functions, WeakMap, ES2022 array methods, and CSS variables. The browser suites can run in Chromium, Firefox, and WebKit (see Checks).

`--by-view-content-font` and `--by-view-line-height` set source/tree typography.

The playground disables header-only settings while Viewer header is off, preserving their values. Appearing animation is disabled while Animations is off.

Use `toolbar: false` to hide the header, or disable `credits`, `themeToggle`, `fontSizeControls`, and `copyButton` individually. Content actions such as search and format-specific buttons use their own options.

Controls use monospace by default; override `--by-view-controls-font` to change it.

## Themes

Use `theme` for light or dark mode and `palette` for the color scheme. GitHub is the default palette. Monokai, Solarized and High Contrast are also built in. Load [xml.themes.css](xml.themes.css) after the base stylesheet for the other palettes.

Options override container settings. Omit an option or pass `null` to keep its current value. Call `setOptions(changes)` on the returned viewer to apply settings immediately. Presentation changes preserve the displayed document. The text controls resize content in `0.125rem` steps. Content padding stays fixed. The document frame, toolbar, and status line keep their size. Reset restores the configured or inherited size. Numeric `fontSize` uses rem. CSS sizes such as `20px` also work within the `0.5rem` to `3rem` range. Invalid appearance values throw `RangeError` before replacing the document.

```html
<div id="viewer" class="dark" data-theme="github"></div>
```

Use **Copy CSS** in the playground to export appearance settings. Set `--by-view-document-bg` for the outer background and `--by-view-container-bg` for panels and controls. Define custom palette variables on the component’s mode class and `[data-theme]` selector. For example:

```css
.byXMLdocument.dark[data-theme="my-ocean"] {
  --by-view-bg: #102a43;
  --by-view-text: #f0f6fc;
}
```

### Palette names

`github`, `monokai`, `solarized`, `high-contrast`, `dracula`, `darcula`, `nord`, `catppuccin`, `catppuccin-frappe`, `catppuccin-macchiato`, `rose-pine`, `rose-pine-moon`, `gruvbox`, `gruvbox-material`, `tokyo-night`, `tokyo-storm`, `tokyo-moon`, `one`, `material`, `material-ocean`, `night-owl`, `synthwave`, `ayu`, `everforest`, `kanagawa`, `selenized`, `vscode`, `monokai-dimmed`, `discord`, `slack`, `bonyur`, `sakura`, `bubblegum`, `candy`, `rose-gold`, `lavender`, `cyberpunk`, `sunset`, `volcano`, `amber`, `terminal`, `paper`, `ink`, `ocean`, `forest`, `mint`, `ice`, `sepia`.

High Contrast text colors target at least [7:1 contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html), with [3:1 contrast for control boundaries and focus cues](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html). Check contrast again when you override colors.

Legacy integrations can use `#byVIEWtheme` or a detected `xml.light.css` / `xml.dark.css` link. The toggle keeps its path, query, and hash and updates viewers sharing the link. Explicit container themes stay independent. Separate theme files are no longer shipped; retain your hosted legacy files to use this alternative.

## Checks and releases

Use Node.js 24 LTS and run these commands from the repository root. For playground checks, check out the companion repositories beside this repository using the tags in [the rendering workflow](.github/workflows/rendering.yml).

```sh
npm ci
npx playwright install chromium
npm run test:core
node .github/scripts/build.mjs --tag v0.0.0-local
npm run release:test
```

[CI](.github/workflows/rendering.yml) runs Chromium, Firefox and WebKit by default. Manual runs can target one browser.

The [release workflow](.github/workflows/release.yml) tests the regular and minified ZIPs. Both contain the runtime files, README and license. The build manifest records the version and source commit. The local build writes `dist/assets/` and `dist/RELEASE_NOTES.md`. Use `--offline` for local minification. Publish by pushing a version tag matching the library’s `VERSION` (for example, `v2` for version 2).

Run `npm run verify:package` to pack, install and check this package in a fresh consumer. It prints the tested tarball path and SHA-512. For the first public npm release, verify that the tag and its commit on `main` both passed the release checks before running `npm publish <verified-tarball-path> --access public --ignore-scripts`. For subsequent releases, configure the npm trusted publisher for this repository, workflow `release.yml`, environment `npm`. A matching tag waits for the same commit to pass the release workflow on `main` before publishing the GitHub release and then the verified npm tarball. To retry an unpublished npm version, dispatch the workflow on that tag. The retry requires the same passing checks and a published GitHub release for that commit.

## Related projects

[CODE.view](https://github.com/byuwur/code.view) · [CSV.view](https://github.com/byuwur/csv.view) · [DIFF.view](https://github.com/byuwur/diff.view) · [JSON.view](https://github.com/byuwur/json.view) · [LOG.view](https://github.com/byuwur/log.view) · [MD.edit](https://github.com/byuwur/md.edit) · [MD.view](https://github.com/byuwur/md.view) · [YAML.view](https://github.com/byuwur/yaml.view)

## License

MIT (c) 2026 Andres Trujillo [Mateus] byUwUr. See [LICENSE](LICENSE.md).
