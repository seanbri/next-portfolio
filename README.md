# Portfolio

This is the portfolio of Sebastian Anton Britner: projects, experience, and an AI twin that answers
questions about them.

## Stack

- Next.js 16 (App Router, Turbopack, Cache Components), React 19, TypeScript
- Tailwind CSS 4
- Motion for reveals and Mila's movements. Scrolling is the browser's own
- AI SDK 7 with OpenRouter for the twin
- Vitest and Playwright with axe for tests

## Develop

Needs Node 22 and npm.

```bash
npm install
npm run dev         # http://localhost:3000
npm run lint
npm run lint:fix    # fixes lint errors, then formats
npm run typecheck
npm test            # content, prompt and chat route
npm run build
npm run test:e2e    # browser tests against the last build
```

The first run of the browser tests needs `npx playwright install chromium`. No test calls the paid
model.

## Add a project

1. Put the logo into `src/content/projects/logos/`: an SVG without a background, about 3:2, that
   works on black.
2. Create `src/content/projects/<slug>.ts`:

   ```ts
   import { getTranslations } from 'next-intl/server'
   import logo from './logos/my-project.svg'
   import type { Project } from './types'

   export async function myProject(): Promise<Project> {
     const t = await getTranslations('projects.myProject')
     return {
       slug: 'my-project',
       title: 'My project',
       summary: t('summary'),
       year: '2026',
       logo,
       stack: ['TypeScript', 'React'],
     }
   }
   ```

3. Add its texts to [`messages/en.json`](messages/en.json), under `projects.myProject`. The summary
   says what it is and who it is for, in at most 160 characters.
4. Import it in [`src/content/projects/index.ts`](src/content/projects/index.ts) and add it to the
   list there. The order of the list is the order on the site.

The row on the home page, the project page, the sitemap, the social image and the twin's knowledge follow from
that. `npm test` checks the content. `types.ts` describes the optional
fields: `note` (a grey line below the summary, such as a disclaimer), `logo`, `cover` (a large picture on the project's page), `role`, `links` and `blocks` (text, lists,
grids of tools with icons, images, and `screens`: an app to click through, with a desktop and a phone picture of each screen). Tools in `stack` get an icon if [`tool-icons.ts`](src/assets/logos/tool-icons.ts) has one.

## Change other content

| What                          | Where                                                  |
| ----------------------------- | ------------------------------------------------------ |
| Every text a visitor can read | [`messages/en.json`](messages/en.json)                 |
| Name, contact links           | [`src/content/profile.ts`](src/content/profile.ts)     |
| Dates, tools and certificates | [`src/content/career.ts`](src/content/career.ts)       |
| Photo of the introduction     | [`src/components/intro.tsx`](src/components/intro.tsx) |

The twin knows only the profile, the career and the projects. [`GLOSSARY.md`](GLOSSARY.md) explains
the terms used in the code.

## Texts and languages

[next-intl](https://next-intl.dev) provides the texts: `useTranslations` in components,
`getTranslations` in async server code. A wrong key is a type error, and ESLint reports text written
directly into a component. Names, brands and tools are the same in every language, so they stay in the
code, and so do the twin's instructions, which only the model reads.

Client Components only get the groups `nav`, `ui` and `twin`, chosen in
[`layout.tsx`](src/app/layout.tsx), so that the other texts are not sent to the browser twice.

The site has one language, set in [`src/i18n/request.ts`](src/i18n/request.ts). For a second one,
translate `en.json` into, for example, `messages/de.json`, and add
[locale-based routing](https://next-intl.dev/docs/routing), which gives each language its own address.
The two `opengraph-image.tsx` files read their alternative text once, so they need the language then too.

## Before going live

1. Set `OPENROUTER_API_KEY` in Vercel, and in `.env` for local use. See
   [`.env.example`](.env.example).
2. At OpenRouter, set a spending limit for that key, and set the privacy settings of the account to
   "ZDR only". Otherwise providers may keep messages to prevent abuse.
3. In the Vercel Firewall, add a rate limit rule with the ID `twin-chat`: 20 requests per 10 minutes
   per IP address. Without the rule, each server instance counts for itself, which slows abuse down
   but does not stop it.

## AI twin

The chat uses `openai/gpt-oss-120b` through OpenRouter, restricted to providers that do not train on
messages and do not routinely store them. Visitors agree to this before their first message. Without a
key the site works, and the chat says that it is unavailable.

If hosting, analytics, the model provider or these settings change, change the privacy notice too.

The prompt, tools and limits are in `src/lib/twin/`, the route in `src/app/api/chat/`.

## Quality

Lighthouse 13.9.1, mobile, production build on a local Mac, median of three runs, 25 December 2026:

|                                    | Target   | `/`    | `/projects/aquaplane` |
| ---------------------------------- | -------- | ------ | --------------------- |
| Performance                        | ≥ 95     | 100    | 100                   |
| Accessibility, best practices, SEO | 100      | 100    | 100                   |
| Largest Contentful Paint           | < 2.0 s  | 1.59 s | 0.91 s                |
| Cumulative Layout Shift            | < 0.05   | 0      | 0                     |
| Total Blocking Time                | < 150 ms | 11 ms  | 4 ms                  |

The first visit to `/` transfers 210 KB of JavaScript (target: below 220 KB). A browser test guards
that limit.

## Notes

- TypeScript stays at 6.0 until `eslint-config-next` supports version 7.
- Motion elements are imported by name from `motion/react-m`. `import * as m` adds unused code to
  every page.

## Logos

The tool icons are from [Simple Icons](https://simpleicons.org) (CC0). The project logos and the marks of BAUHAUS
and Universität Trier were redrawn as SVG from the originals. The two marks are trademarks of their owners and only
name employer and university. The logo of tr-dashboard is the mark of Trade Republic, a trademark of its owner. It
only names the broker whose export the project reads; the project is not an official Trade Republic product.

## License

All rights reserved. This portfolio and all contents (texts, images, code etc.) are subject to the copyright of Sebastian Britner. It is not permitted to use, copy, modify or distribute the portfolio or parts of it without the express written permission of Sebastian Anton Britner.

Please contact me at Sebastian.Britner@gmx.de for any inquiries regarding the use of my portfolio.
