# Understanding Distributed Systems

A short interactive **course** on how shared ledgers work — not a crypto product or app brand. Six chapters, diagrams you can change, quizzes that keep progress in the browser.

**Live demo:** [https://block-learn-five.vercel.app](https://block-learn-five.vercel.app)

![Shared notebook debts](public/images/readme-owe-ledger.png)

![Hash-linked blocks](public/images/readme-hash-chain.png)

![Consensus race](public/images/readme-consensus.png)

## What it teaches

1. **What is Blockchain?** — one list of debts, one keeper vs shared copies  
2. **Blocks & Cryptography** — fingerprints, links, and edits that show up  
3. **Trust, Agreement & Governance** — one history when copies disagree  
4. **Transactions** — signed requests the copies can check  
5. **Smart Contracts** — rules that run on the shared record  
6. **Beyond Blockchain** — when a shared ledger is (and isn’t) worth it  

The course loop: **typed lesson copy → interactive diagrams → quiz progress in `localStorage`**. No auth, database, or API.

## Look & feel

- **Light and dark themes** — toggle in the header; preference in `localStorage`, applied before paint
- **DM Sans + Space Mono** — body copy and mono fingerprints/hashes
- **Chapter artwork** — SVG marks per chapter; some figures ship light and dark variants (`*-dark.svg`)
- **Motion with restraint** — diagrams use Motion; reduced-motion paths are covered in Playwright

## Stack

| Layer | Choice |
| --- | --- |
| App | Next.js 15 (App Router), React 19, TypeScript strict |
| UI | Tailwind 4, shadcn / Base UI, Lucide |
| Diagrams | Motion, React Flow (`@xyflow/react`) where graphs help |
| Tests | Vitest (rules & content), Playwright (+ axe a11y) |
| Deploy | Vercel; chapters via `generateStaticParams` |

Node **≥ 22**.

## Approach

Built as a portfolio frontend piece: a complete course UI, typed curriculum, and testable teaching rules — without inventing a backend the lessons don’t need.

- Course content is a typed `ContentBlock` union; diagram types are derived from that schema.
- Chapter pages are static/SSR. Heavy diagrams load as client components through `chapter-diagram.tsx`.
- Teaching rules live next to each interactive in `*model.ts` as pure functions with unit tests.
- Quizzes are keyboard-friendly with live feedback. Progress is per-question in the browser; Reset clears it.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest unit tests |
| `npm run test:e2e` | Playwright: progress, navigation, keyboard, diagrams, a11y |

## Tests

- **Unit** — content/quiz contracts, progress sanitize, teaching fingerprint, and diagram models (ledgers, consensus, agreement, contracts, applications, hash labs, and more).
- **Browser** — progress across pages (sidebar, syllabus, Reset, course-complete dialog, corrupt storage), full syllabus walk and 404, keyboard quizzes, key diagram outcomes with and without reduced motion, phone layout / mobile sidebar, and axe WCAG checks on home + every chapter.

Tests assert where a flow ends, not animation frames.

## Project map

```
app/                 # App Router pages, layouts, SEO (sitemap, robots)
components/          # Course chrome + interactive diagrams by topic
lib/                 # Catalog, ContentBlock content, quizzes, progress, site config
public/images/       # Chapter SVGs, dual-theme figures, README screenshots
e2e/                 # Playwright specs
```

Diagrams sit under topic folders (`ledger/`, `agreement/`, `hash-check/`, `smart-contracts/`, `applications/`, …). Rules stay in `*model.ts`; UI stays in the companion components. `components/chapter-diagram.tsx` is the dynamic import registry.

## Progress

Each quiz question is one progress unit. Finish every question in a chapter and that chapter is done. Progress lives in `localStorage` only. Resume picks the first incomplete chapter; Reset in the sidebar clears everything.

## Security posture

Static public course site — no accounts, no secrets, no server data. Hardening is a **small browser attack surface**, not identity or multi-tenant isolation.

In `next.config.ts`:

- **Content-Security-Policy** — `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `connect-src 'self'`. Scripts and styles still allow `'unsafe-inline'` for the theme boot script and Next hydration.
- **Other headers** — `nosniff`, strict referrer policy, production `X-Frame-Options: DENY`, Permissions-Policy with camera/mic/geo off.
- **App defaults** — `poweredByHeader: false`, React Strict Mode, typed routes.

Intentionally omitted (scope, not oversight):

- **No auth / accounts** — progress is local-only.
- **No database or API** — chapters are static; rules run as pure client functions.
- **No telemetry** — no analytics or Sentry; keeps CSP simple and avoids collecting learner data.

Auth, multi-device sync, and observability would only matter if this grew into a multi-user product.

## Deploy

1. Push the repo to GitHub.
2. Import the project on [Vercel](https://vercel.com).
3. Set `NEXT_PUBLIC_SITE_URL` to the production origin so sitemap, robots, and Open Graph URLs resolve.

## Notes

- No separate product name — the course title on the landing page is enough for SEO and the browser tab.
- The hash demos use a short teaching fingerprint (labeled in the UI) so the lesson stays readable; the hash lab also shows real SHA-256 where needed.
