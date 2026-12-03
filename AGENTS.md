# AGENTS.md — Instructions for AI assistants

## Project: My SvelteKit Starter

This is a **Svelte 5 + SvelteKit 2 + TypeScript + Tailwind CSS v4** project.
It uses Svelte 5 runes (`$state`, `$props`, `$derived`, `$effect`) and shadcn-svelte.

Este proyecto usa pnpm. No uses npm ni generes package-lock.json salvo petición explícita.

---

## GOLDEN RULE — READ THIS FIRST

**NEVER write raw HTML if a component already exists for that.**

Before writing `<button>`, `<h1>`, `<section>`, `<div class="card">`, or similar,
check this list. If a component does the job, **use it**.

```svelte
<!-- BAD: raw HTML -->
<button class="bg-blue-500 px-4 py-2 rounded-lg">Click</button>
<h1 class="text-4xl font-bold">Title</h1>
<div class="p-6 rounded-xl border bg-card">Content</div>

<!-- GOOD: existing components -->
<Button variant="default">Click</Button>
<h1 class="text-4xl font-bold tracking-tight text-foreground">Title</h1>
<Card class="p-6">
  <CardHeader><CardTitle>Content</CardTitle></CardHeader>
  <CardContent>...</CardContent>
</Card>
```

### shadcn-svelte component catalog

| Component    | Import                        | Key props                                                                                                    |
| ------------ | ----------------------------- | ------------------------------------------------------------------------------------------------------------ |
| **Button**   | `$lib/components/ui/button`   | `variant="default\|secondary\|outline\|ghost\|destructive\|link" size="default\|sm\|lg\|icon" href disabled` |
| **Card**     | `$lib/components/ui/card`     | `Card`, `CardContent`, `CardHeader`, `CardTitle`, `CardFooter`, `CardDescription`, `CardAction`              |
| **Dialog**   | `$lib/components/ui/dialog`   | `open title onclose`                                                                                         |
| **Input**    | `$lib/components/ui/input`    | `type placeholder bind:value`                                                                                |
| **Textarea** | `$lib/components/ui/textarea` | `rows placeholder bind:value`                                                                                |
| **Label**    | `$lib/components/ui/label`    | `for`                                                                                                        |
| **Skeleton** | `$lib/components/ui/skeleton` | `width height class`                                                                                         |
| **Spinner**  | `$lib/components/ui/spinner`  | `class="size-{n}"`                                                                                           |

### Project-specific components

| Component           | Import                                      | Key props                                                                                                       |
| ------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| **Container**       | `$lib/components/ui/Container.svelte`       | `as="div\|section"`                                                                                             |
| **Section**         | `$lib/components/ui/Section.svelte`         | `variant="default\|muted\|soft\|surface" id`                                                                    |
| **Heading**         | `$lib/components/ui/Heading.svelte`         | `level={1\|2\|3\|4} eyebrow kicker align`                                                                       |
| **Text**            | `$lib/components/ui/Text.svelte`            | `variant="body\|muted\|small\|label" align`                                                                     |
| **Grid**            | `$lib/components/ui/Grid.svelte`            | `columns={n} gap className`                                                                                     |
| **HeroSection**     | `$lib/components/ui/HeroSection.svelte`     | `eyebrow title subtitle primaryLabel primaryHref secondaryLabel secondaryHref align`                            |
| **FeaturesSection** | `$lib/components/ui/FeaturesSection.svelte` | `eyebrow title subtitle items=[{icon,title,description}] id`                                                    |
| **Sonner (Toast)**  | `$lib/components/ui/sonner`                 | `<Toaster />` in +layout.svelte                                                                                 |
| **CopyButton**      | `$lib/components/CopyButton.svelte`         | `text label`                                                                                                    |
| **Newsletter**      | `$lib/components/Newsletter.svelte`         | `title subtitle action buttonLabel`                                                                             |
| **AiPrompt**        | `$lib/components/AiPrompt.svelte`           | `placeholder message maxLength`                                                                                 |
| **JsonLd**          | `$lib/components/JsonLd.svelte`             | `type headline datePublished dateModified description author image faq[] howto[] softwareName softwareCategory` |
| **Footer**          | `$lib/components/Footer.svelte`             | Links; translatable copy (`layout.footer.*`)                                                                    |

The **home** (`src/routes/+page.svelte`) loads copy from **i18n** (`home.*` in `es.json` / `en.json`). SEO is updated with `setSeo` inside `$effect` when the locale changes. Stitch/M3 styles: utilities in `src/lib/styles/stitch-m3.css`.

The **document title** in the layout uses **`{$seo.title}`** (store in `src/lib/seo.ts`), not a fixed i18n title string.

### Stores and utilities

```ts
import { toast } from 'svelte-sonner';
toast.success('Message'); // success | error | info | warning
// Layout mounts `<Toaster />` (Sonner/shadcn).

import { mode, toggleMode } from 'mode-watcher';
// mode.current === 'dark' | 'light' | 'system', toggleMode() to toggle

import { clickOutside } from '$lib/actions/clickOutside';
// use:clickOutside={fn} → runs fn on outside click

import { t, locale, setLocale } from '$lib/i18n/index';
// {$t('key')} to translate, setLocale('es'|'en')

import { setSeo } from '$lib/seo';
// Prefer returning `seo` from `+page.ts` / `+page.server.ts` for SSR; `setSeo(...)` overrides on client.

import { reveal } from '$lib/reveal';
// use:reveal={{ stage: 'title'|'content', delay: 120 }}

import { cn } from '$lib/utils';
// cn('foo', 'bar') → merge classes with tailwind-merge
```

### If the component you need does NOT exist

Then create it. But:

1. Put it in `src/lib/components/ui/` if it is generic
2. Use `<script lang="ts">` with `$props()`
3. Use Tailwind for styles
4. Use `$state()`, `$derived()`, `$effect()` for state

---

## Golden rules (summary)

ALWAYS read `src/lib/site-config.ts` before changing names, links, or SEO.
ALWAYS use the components above instead of hand-written HTML.
ALWAYS translate visible strings with `$t('key')` **if the page uses i18n**.

---

## Key structure

| Folder                         | Purpose                                         |
| ------------------------------ | ----------------------------------------------- |
| `src/routes/`                  | Pages (filesystem routing)                      |
| `src/lib/components/ui/`       | shadcn-svelte + shared UI                       |
| `src/lib/components/`          | Project components                              |
| `src/lib/i18n/`                | ES/EN translations                              |
| `src/lib/server/`              | Server-only code                                |
| `src/app.css`                  | Global CSS, Tailwind v4, shadcn theme variables |
| `src/lib/styles/stitch-m3.css` | Stitch-style M3 tokens (`text-h1`, etc.)        |
| `static/`                      | Static assets                                   |

---

## Required Svelte 5 patterns

```svelte
<script lang="ts">
  // Typed props — Svelte 5 style
  let { title, items = [] }: { title: string; items?: string[] } = $props();

  // Local state
  let open = $state(false);

  // Derived
  const total = $derived(items.length);

  // Effect
  $effect(() => {
    console.log('open changed:', open);
  });
</script>
```

### Slots → Snippets (Svelte 5)

```svelte
<!-- BEFORE (Svelte 4) -->
<slot name="header" />

<!-- NOW (Svelte 5) -->
{@render children?.()}
```

### Props with `$props()` — NOT with generics

```svelte
<!-- BAD -->
let { title } = $props<string>();

<!-- GOOD -->
let { title }: { title: string } = $props();
```

---

## CSS

- **Tailwind CSS v4** with `@import "tailwindcss"`
- shadcn variables: `--primary`, `--primary-foreground`, `--background`, `--foreground`, `--border`, `--muted`, etc.
- Custom variables: `--accent`, `--text-main`, `--text-secondary`, `--bg-main`, `--bg-soft`
- Scoped styles per component: `<style>...</style>`

---

## SEO + GEO (Generative Engine Optimization)

La plantilla trae SEO técnico **y** GEO automatizado SSR-first. Devuelve `seo` desde `+page.ts` / `+page.server.ts` para que Google, Open Graph y JSON-LD se rendericen en SSR (y usa `setSeo({...})` solo como override reactivo opcional en cliente).

### `seo` en `load()` (recomendado para SSR)

```ts
// src/routes/mi-ruta/+page.ts
import type { PageLoad } from './$types';
import type { SeoState } from '$lib/seo';

export const load: PageLoad = async ({ parent }) => {
  const { locale } = await parent();
  const seo: Partial<SeoState> = {
    title: '...',
    description: '...',
    schemaType: 'WebPage', // WebPage | Article | FAQPage | HowTo | CollectionPage | …
    keywords: ['svelte', 'starter'],
    locale,
    // GEO opcional:
    faq: [{ question: '¿…?', answer: '…' }],
    howto: [{ name: 'Paso 1', text: '…' }],
    softwareName: 'Mi App',
    softwareCategory: 'BusinessApplication'
  };
  return { seo };
};
```

### Qué se inyecta automáticamente desde `+layout.svelte`

- `<title>`, `<meta description>`, `<meta keywords>`, `<meta author>` desde `page.data.seo` (con reset automático en `beforeNavigate` si se usó `setSeo`)
- `<link rel="canonical">` calculado desde la ruta actual
- Open Graph completo (`og:title/description/url/image/type/locale`)
- Twitter Cards (`summary_large_image`)
- `<link rel="alternate" type="text/plain" href="/llms.txt">`
- `<link rel="alternate" type="text/markdown">` hacia el twin de la ruta (`/index.md`, `/ruta.md`)
- `<html lang>` resuelto en SSR vía cookie `site_locale` (o `portfolio_locale`) + `Accept-Language`
- Content negotiation AEO en `hooks.server.ts` + header `Link` HTTP en HTML

### Qué se inyecta automáticamente desde `JsonLd.svelte`

- `Organization` con logo PNG (`/favicon.png`) y `sameAs`
- `WebSite`
- Schema de página (`WebPage`/`Article`/...) con `inLanguage`
- `BreadcrumbList` desde la URL (con decodificación segura y escape XSS en JSON-LD)
- `FAQPage` si `seo.faq` está presente
- `HowTo` si `seo.howto` está presente
- `SoftwareApplication` si `seo.softwareName` está presente

### Endpoints GEO (todos dinámicos)

| Endpoint                | Propósito                                                                 | Genera contenido desde             |
| ----------------------- | ------------------------------------------------------------------------- | ---------------------------------- |
| `/sitemap.xml`          | Índice XML de rutas HTML indexables (sin twins `noindex`)                 | `src/lib/site-pages.ts`            |
| `/robots.txt`           | Permisos para crawlers IA (GPTBot, ClaudeBot, Perplexity, Gemini, CCBot…) | `src/routes/robots.txt/+server.ts` |
| `/llms.txt`             | Índice Markdown estándar [llmstxt.org](https://llmstxt.org)               | `site-pages.ts` + i18n             |
| `/llms-full.txt`        | Contenido completo del sitio en Markdown para ingesta directa por LLMs    | i18n                               |
| `/index.md`, `/ruta.md` | Twins Markdown AEO por página (también vía `Accept: text/markdown`)       | `src/lib/aeo/builders/` + i18n     |
| `/api/og?title=…`       | Open Graph SVG dinámico                                                   | parámetro `title`                  |

### AEO (Markdown twins + content negotiation)

Cada ruta con `aeoTwin !== false` tiene un **twin Markdown** para agentes IA (spec [Dualmark](https://dualmark.dev/docs/spec/overview) / [acceptmarkdown](https://acceptmarkdown.com/)):

| Capa                         | Qué hace                                                                                                       |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `hooks.server.ts`            | Si `Accept: text/markdown`, URL `*.md` o crawler IA (excluyendo Googlebot/bingbot/Applebot), responde twin AEO |
| `+layout.svelte`             | `<link rel="alternate" type="text/markdown" href="…">`                                                         |
| `src/lib/aeo/`               | Parser `Accept`, headers anti-poisoning (`Cache-Control: private`), builders desde i18n, registry              |
| `src/routes/*.md/+server.ts` | URLs hermanas (`/index.md`, `/components.md`)                                                                  |

Headers en respuestas **twin** (no en HTML): `Content-Type: text/markdown`, `Vary: Accept, Accept-Language, Cookie` (+ `User-Agent` en negociación), `Cache-Control: private`, `X-AEO-Version: 1.0`, `X-Markdown-Tokens`, `X-Robots-Tag: noindex`.

### Añadir una página nueva al GEO + AEO

1. Crea la ruta en `src/routes/...`
2. Devuelve `seo` en `+page.ts` / `+page.server.ts` (y declara `depends(LOCALE_LOAD_DEPENDENCY)` si usas `+page.server.ts`)
3. Añade entrada en `sitePages` (`src/lib/site-pages.ts`)
4. Añade `buildXxxMarkdown` en `src/lib/aeo/builders/` y regístralo en `src/lib/aeo/registry.ts` (o marca `aeoTwin: false`)
5. Crea `src/routes/<slug>.md/+server.ts` (home: `index.md`)

Con eso entra en `/sitemap.xml`, `/llms.txt`, `/llms-full.txt` y negociación AEO automáticamente.

---

## i18n

```svelte
import {t} from '$lib/i18n/index';
{$t('key.from.json')}
```

---

## Dark mode

```svelte
import {(mode, toggleMode)} from 'mode-watcher'; import {(Moon, Sun)} from 'lucide-svelte';

<Button variant="ghost" size="icon" onclick={toggleMode}>
  {#if mode.current === 'dark'}
    <Moon />
  {:else}
    <Sun />
  {/if}
</Button>
```

---

## Creating a new page

1. `src/routes/my-page/+page.svelte`
2. `<script lang="ts">` at the top with imports
3. `setSeo(...)` for SEO
4. If loading server data: `+page.ts` with `load()`
5. If it has a form: `+page.server.ts` with `actions`
6. `+page.svelte` must **not** use `async` — data loading belongs in `+page.ts`

---

## Creating a new component

1. Typed props with `$props()`
2. State with `$state()`, derived with `$derived()`
3. Generic → `src/lib/components/ui/`
4. Project-specific → `src/lib/components/`
5. Use Tailwind for styles; avoid custom CSS when Tailwind can do it

---

## External design → code (Stitch, Lovable, Figma HTML, etc.)

When the user brings **reference from another tool** and asks for **visual parity** with this template:

1. **Do not dump raw HTML without mapping** — map blocks to **Button, Card, Section, Heading, Grid**, etc. from the catalog above.
2. **Tokens first** — align colors and typography with `src/app.css`, M3/Stitch utilities in `src/lib/styles/stitch-m3.css`, and copy in **i18n** if the page already uses `$t()`.
3. **Ask the user** (if missing) for screenshots or exported CSS/HTML and breakpoints to respect.
4. **Finish with** `pnpm run check` and summarize what matched vs. what was approximated.

Detailed guide and copy-paste prompt: **`DESIGN_TO_CURSOR.md`**.

---

## shadcn-svelte CLI

```bash
pnpm dlx shadcn-svelte@latest add <component>
```

Available components: button, card, dialog, skeleton, spinner, sonner, input, textarea, label, accordion, avatar, badge, calendar, checkbox, command, dropdown-menu, form, popover, progress, select, separator, sheet, slider, switch, table, tabs, toggle-group, tooltip

---

## type-only imports

When you use `Snippet` as a type, import with `import type`:

```svelte
<script lang="ts">
  import type { Snippet } from 'svelte';
  let { children }: { children: Snippet } = $props();
</script>
```

---

## 🛠️ DEVELOPMENT METHODOLOGY (Superpowers Framework Integration)

You must strictly override your default ad-hoc behavior to follow the Superpowers skills framework methodology. Never jump straight into code generation or file modifications.

### Phase 1: Brainstorming & Architecture Gate

- Before touching or writing any implementation code, you must invoke the 'brainstorming' skill.
- Review the "GOLDEN RULE" of this project: mapping visual references to existing layout/UI catalog components (`Button`, `Card`, `Section`, `Heading`, `Grid`) is non-negotiable. NEVER write raw HTML alternatives.
- Present a structural design in clean markdown sections for human validation before proceeding.

### Phase 2: Micro-Task Planning (`/write-plan`)

- Run the `/write-plan` sequence based on the approved brainstorming.
- Break down the implementation into granular, atomic steps.
- Every single task MUST specify:
  1. Exact file paths to create or modify (respecting the Key Structure table).
  2. Full, production-ready Svelte 5 Runes syntax (explicit typed props with `$props()`, no `$props<T>()` generics, and proper `Snippet` type-only imports).
  3. Clear verification steps. No placeholders or `// TODO` allowed.

### Phase 3: Test-Driven Development (TDD)

- Enforce a strict Red-Green-Refactor development cycle.
- Write or prepare a verification test/check first. Watch it fail.
- Write the minimal, compliant code required to make it pass.
- Run `pnpm run check` immediately to ensure 0 errors and 0 warnings before declaring a task complete.

### Phase 4: Systematic Debugging & GEO Validation

- If a test, compilation, or runtime execution fails, stop immediately.
- Trigger 'systematic-debugging' utilizing a strict 4-phase root cause analysis instead of guessing solutions.
- When creating new routes, automatically cross-verify that the endpoint is correctly mapped into `sitePages`, has its corresponding `.md` twin server route, and triggers `setSeo({...})` using `$effect` + `$locale` to avoid breaking the AEO pipeline.

### Phase 5: Complete Verification Before Completion

- Before declaring any task finished, you MUST run the verification suite:
  ```bash
  pnpm run verify
  ```
- This runs: static analysis (`oxlint`), dead-code analysis (`knip`), TypeScript check (`svelte-check`), code style formatting (`prettier`), unit testing (`vitest`), and a production compilation check (`vite build`).
- Do not mark the task as complete if any step in `pnpm run verify` fails. Fix all issues and run verify again.
