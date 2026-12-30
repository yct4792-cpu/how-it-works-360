// Shared browser start for the end-to-end scripts.
// PLAYWRIGHT = path to playwright's index.mjs (default: the installed 'playwright' package)
// CHROME = browser executable (default: playwright's own download)
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright')
export const ROOT = fileURLToPath(new URL('../../../', import.meta.url))
export const PAGE = 'file://' + ROOT + 'index.html'
export const OUT = ROOT + 'source/test/output/'
fs.mkdirSync(OUT, { recursive: true })
export const launch = () => chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] })
