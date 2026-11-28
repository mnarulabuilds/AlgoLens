// Bundle-size guard for the Next.js static export in ./out.
// Checks (gzip): the JS loaded by the home page, and the largest single chunk.
import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import { gzipSync } from "zlib"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.join(__dirname, "..", "out")
const chunksDir = path.join(outDir, "_next", "static", "chunks")

const LIMITS_KB = {
  homeInitialJs: Number(process.env.BUNDLE_LIMIT_HOME_KB ?? 260),
  largestChunk: Number(process.env.BUNDLE_LIMIT_CHUNK_KB ?? 300),
}

const gzipKb = (file) => gzipSync(fs.readFileSync(file)).length / 1024

if (!fs.existsSync(chunksDir)) {
  console.error("Export output not found. Run `npm run build` first.")
  process.exit(1)
}

const html = fs.readFileSync(path.join(outDir, "index.html"), "utf8")
const homeScripts = [
  ...new Set(
    [...html.matchAll(/_next\/static\/chunks\/([^"'?\s]+\.js)/g)].map(
      (m) => m[1]
    )
  ),
]
const homeKb = homeScripts
  .map((f) => path.join(chunksDir, f))
  .filter((f) => fs.existsSync(f))
  .reduce((sum, f) => sum + gzipKb(f), 0)

let largest = { name: "", kb: 0 }
for (const f of fs.readdirSync(chunksDir)) {
  if (!f.endsWith(".js")) continue
  const kb = gzipKb(path.join(chunksDir, f))
  if (kb > largest.kb) largest = { name: f, kb }
}

const violations = []
console.log(
  `Home page initial JS: ${homeKb.toFixed(1)} KB gzip (limit ${
    LIMITS_KB.homeInitialJs
  })`
)
console.log(
  `Largest chunk: ${largest.name} ${largest.kb.toFixed(1)} KB gzip (limit ${
    LIMITS_KB.largestChunk
  })`
)
if (homeKb > LIMITS_KB.homeInitialJs) violations.push("home page initial JS")
if (largest.kb > LIMITS_KB.largestChunk)
  violations.push(`chunk ${largest.name}`)

if (violations.length) {
  console.error(`Bundle size limits exceeded: ${violations.join(", ")}`)
  process.exit(1)
}
console.log("Bundle size OK")
