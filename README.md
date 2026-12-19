# AlgoLens

**AlgoLens** is an interactive visualization playground for **Computer Science, Mathematics, Physics, Games, Operating Systems, Networking, Machine Learning, Security, and Digital Logic**. It bridges the gap between abstract theory and intuition by letting you **see** algorithms run, **tweak** parameters, and **experiment** with simulations.

[**Live Demo**](https://mnarulabuilds.github.io/AlgoLens/) | [**Watch Demo Video**](https://youtu.be/ULegeOI0ALE)

## Features

### Algorithms

Pathfinding & graphs (A\*, Dijkstra, Bellman-Ford, Floyd-Warshall, BFS, DFS, MST), sorting & searching, math utilities (factorial, Fibonacci, primes, sieve), and classics like N-Queens, Tower of Hanoi, and Huffman coding.

### Data Structures

Arrays, linked lists, stacks, queues, trees (binary, B-tree, B+, red-black, trie), heaps, disjoint set union, hash lookup, and sets.

### Physics & Math

Solar system, pendulums, wave interference, projectile motion, optics, thermodynamics, 2D/3D plotters, Taylor/Fourier series, fractals, and more.

### Game Zone

Chess, Sudoku, Tetris, 2048, Snake, Minesweeper, Connect Four, Breakout, and many puzzles.

### Operating Systems

CPU scheduling, page replacement, disk scheduling, Banker's algorithm, dining philosophers, memory allocation.

### Computer Networking

OSI model, TCP handshake, DNS lookup, IPv4 subnetting.

### Machine Learning

Linear regression, k-means, neural networks, gradient descent, k-NN.

### Cyber Security & Digital Logic

Caesar cipher, RSA, hashing; logic gates, SR latch, MUX, 7-segment display, full adder.

### Platform features

- **Favorites & profile** — star any visualizer; track recently viewed pages
- **Dark / light mode** — toggle in the header (respects system preference by default)
- **Search** — jump to any of 100+ visualizers from the header
- **Share links** — copy URL including visualizer query parameters
- **Learning paths** — curated sequences with completion tracking
- **Bug reports** — optional Web3Forms integration
- **Step-through player** — play, pause, step **backwards**, scrub a timeline, and share a link to an exact step (`?step=42`)
- **Quiz mode** — "predict the next step" questions on Sorting and Dynamic Programming (`?quiz=1`)
- **Embeds** — `Embed` button copies an `<iframe>`; `?embed=1` shows a chrome-free view for blogs and course pages
- **Command palette** — <kbd>⌘K</kbd> / <kbd>Ctrl K</kbd> to jump anywhere, toggle the theme, or open a random visualizer
- **Offline support** — a service worker caches the app after the first visit (see [Offline caching](#offline-caching))

### Sorting deep dive

Nine algorithms (bubble, selection, insertion, shell, merge, quick, heap, counting, radix) with live comparison/write counters, a **Sort Race** mode that runs up to six side by side on the same input, and a **Complexity** chart comparing measured operation counts with fitted Big-O curves. Inputs can be random, nearly sorted, reversed, few-unique, or typed in.

### Dynamic programming & strings

Coin change, LIS, LCS, edit distance and 0/1 knapsack, filling the table cell by cell with dependencies and traceback highlighted. KMP (with its failure table) and Rabin–Karp (rolling hash and spurious hits).

### Newer categories

Computer **Graphics**, **Quantum** computing, **Signal** processing, **Economics**, **HCI**, and **Robotics** — each with interactive starter visualizers.

Also included: AVL trees, segment trees, maximum flow, convex hull, inverse kinematics, DFA/NFA, cache simulation, FFT, TCP congestion control, and minimax with alpha-beta pruning. **Theory of Computation** and **Computer Architecture** are first-class categories.

## Tech stack

- **Frontend**: React 19, Next.js 16 App Router, TypeScript
- **Styling**: SCSS modules and CSS variables
- **Visualization**: Three.js, Chart.js, Math.js, Chess.js
- **Routing**: Next.js App Router with static export for GitHub Pages
- **Testing**: Vitest, Testing Library

## Prerequisites

- **Node.js** 20.9 or later
- **npm** 9 or later

## Installation & usage

```bash
git clone https://github.com/mnarulabuilds/AlgoLens.git
cd AlgoLens
npm install
npm run dev          # Next.js dev server at http://localhost:3000
```

To preview the static export (the same files GitHub Pages serves):

```bash
npm run build
npm start            # serves `out/` at http://localhost:3000
```

## Scripts

| Script                                            | Description                                        |
| ------------------------------------------------- | -------------------------------------------------- |
| `npm run dev`                                     | Next.js development server                         |
| `npm start` / `npm run preview` / `npm run serve` | Serve the static export in `out/`                  |
| `npm run build`                                   | Production static export to `out/`                 |
| `npm run test`                                    | Run unit tests                                     |
| `npm run test:coverage`                           | Run tests with coverage report                     |
| `npm run lint`                                    | ESLint                                             |
| `npm run typecheck:strict`                        | Strict TypeScript check                            |
| `npm run validate:routes`                         | Ensure every registered route has a module on disk |
| `npm run test:e2e`                                | Playwright smoke tests (starts dev server)         |
| `npm run deploy`                                  | Export for GitHub Pages and publish via `gh-pages` |

## Environment variables

Copy `.env.example` to `.env` and set `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` to enable in-app bug reports. For GitHub Pages deploys, add the same secret in your repository settings (used by the deploy workflow).

## Deploying to GitHub Pages

The live site is published from the `master` branch by `.github/workflows/deploy.yml`:

1. Enable GitHub Pages for the repository and set the source to **GitHub Actions**.
2. Optionally add the repository secret `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` so bug reports work on the live site.
3. Merge to `master`. The workflow runs `GITHUB_PAGES=true npm run build`, uploads the `out/` folder, and deploys it.

Local export uses the same static files without the `/AlgoLens` base path:

```bash
npm run build
npm start
```

`npm run deploy` is an alternate publish path that builds with `GITHUB_PAGES=true` and pushes `out/` with the `gh-pages` package. Prefer the Actions workflow so CI and Pages stay in sync.

## Offline caching

`public/sw.js` registers in production only. Strategy:

- `/_next/static/*` hashed assets: cache-first (immutable).
- Same-origin navigations and other GETs: network-first, then the cache, then the cached home page as an offline shell.
- Cache names include `VERSION`. Bump `VERSION` whenever the service worker or cached shell must be invalidated.

## Important decisions

- **Static export** (`output: "export"`) so the app can be hosted on GitHub Pages with no Node server.
- **`npm run dev` for local work**; `npm start` only previews the already-built `out/` folder.
- **CSP via a `<meta>` tag** because GitHub Pages cannot set custom response headers. The policy allows Next.js inline bootstrapping, Three.js/`blob:` workers, and Web3Forms. `frame-ancestors` cannot be set from a meta tag, so intentional `?embed=1` iframe embeds keep working.
- **Bug reports** post to Web3Forms from the browser. Title, description, and email lengths are capped in the form and again in `sendBugReportEmail`.
- **Flood Fill pixel readout** writes text through React state.

## Project structure

```
app/
└── [[...slug]]/    # Next.js App Router and static route entry
src/
├── base/           # App shell, header, footer
├── common/         # Shared components, hooks, context
├── dashboard/      # Home, category, and profile pages
└── routing/
    ├── base/       # Route registry and visualizer module map
    └── site/       # Visualizer components by category
```

## Building a step-through visualizer

New visualizers can use the shared frame player in `src/common/player`:

1. Write the algorithm as a generator in `src/common/algorithms/` that `yield`s a `Frame` (`{ state, line, note }`) for every observable step. Keep it pure so it can be unit-tested.
2. Render it with `<FrameVisualizer frames={recordFrames(myAlgo(input))} render={(state) => …} pseudocode={…} info={…} topicId="cat/Topic" />`. This gives you playback, step-back, scrubbing, `?step=` deep links, completion tracking and the pseudocode sidebar.
3. Register the page in `routes.ts` (or `categories/extendedCategories.ts`) and `siteModules.ts`, and add an entry to `learnContent.ts`.

See `src/routing/site/os/components/DeadlockDetection` for a compact example.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Pull requests welcome!

## License

[MIT](LICENSE)
