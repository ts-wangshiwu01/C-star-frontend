#!/usr/bin/env node
/**
 * generate-dev-token.mjs
 *
 * Local dev helper: sign a valid ALDP-style JWT with the gateway's MOCK RSA
 * private key so you can log in to the C-Star frontend without a real SSO IdP.
 *
 * The mock key ships in the backend gateway config
 * (c-star-api-gateway/src/main/resources/application.yml → cstar.sso.mock.jwk).
 * The gateway defaults to mode=mock, so it verifies against this key's public
 * part — exactly what we sign with here.
 *
 * Expected claims (SsoJwtVerifier CK-01~03):
 *   - iss            == cstar.sso.issuer  (default https://sso.example.com)
 *   - exp            in the future
 *   - sso_id         required, non-blank
 *   - display_name   required, non-blank
 *
 * Output: prints the JWT and, if VITE_DEV_JWT is referenced from .env, gives a
 * copy-paste line. Run with:
 *   npm run dev:token
 *
 * To make the frontend "Use VITE_DEV_JWT" button work, paste the printed token
 * into `.env` as:
 *   VITE_DEV_JWT=<token>
 */

import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import { webcrypto } from 'node:crypto'

const __dirname = dirname(fileURLToPath(import.meta.url))
const frontendRoot = resolve(__dirname, '..')
const gatewayYml = resolve(frontendRoot, '..', 'c-star-api-gateway', 'src', 'main', 'resources', 'application.yml')
const envPath = join(frontendRoot, '.env')

// --- CLI options -------------------------------------------------------------
const args = process.argv.slice(2)
const optSsoId = args.includes('--sso-id')
  ? args[args.indexOf('--sso-id') + 1]
  : process.env.CSTAR_DEV_SSO_ID ?? 'dev.demo'
const optName = args.includes('--name')
  ? args[args.indexOf('--name') + 1]
  : process.env.CSTAR_DEV_NAME ?? 'Dev Demo'
const ttlHours = args.includes('--ttl')
  ? Number(args[args.indexOf('--ttl') + 1])
  : 24
const writeEnv = args.includes('--write-env') && !args.includes('--no-write')

// --- Load the mock private JWK from the gateway config ----------------------
if (!existsSync(gatewayYml)) {
  console.error(`[dev-token] gateway config not found:\n  ${gatewayYml}\n`)
  console.error('Expected the c-star-api-gateway folder under .microservices/c-star/.')
  process.exit(1)
}
const yml = readFileSync(gatewayYml, 'utf8')
const match = yml.match(/mock:\s*\n\s*jwk:\s*'([^']+)'/s)
if (!match) {
  console.error('[dev-token] could not find cstar.sso.mock.jwk in gateway application.yml')
  process.exit(1)
}
let jwk
try {
  jwk = JSON.parse(match[1])
} catch (e) {
  console.error('[dev-token] malformed mock JWK JSON:', e.message)
  process.exit(1)
}

// --- Sign an RS256 JWT -------------------------------------------------------
const key = await webcrypto.subtle.importKey(
  'jwk',
  jwk,
  { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
  false,
  ['sign'],
)

const header = Buffer.from(JSON.stringify({ alg: 'RS256', kid: jwk.kid, typ: 'JWT' })).toString('base64url')
const now = Math.floor(Date.now() / 1000)
const claims = {
  iss: process.env.CSTAR_DEV_ISSUER ?? 'https://sso.example.com',
  iat: now,
  exp: now + ttlHours * 3600,
  sso_id: optSsoId,
  display_name: optName,
}
const payload = Buffer.from(JSON.stringify(claims)).toString('base64url')
const signingInput = `${header}.${payload}`
const signature = await webcrypto.subtle.sign(
  'RSASSA-PKCS1-v1_5',
  key,
  new TextEncoder().encode(signingInput),
)
const token = `${signingInput}.${Buffer.from(signature).toString('base64url')}`

// --- persist to .env when requested ------------------------------------------
if (writeEnv) {
  let env = ''
  if (existsSync(envPath)) {
    env = readFileSync(envPath, 'utf8')
  }
  // Drop the lines this script owns (header + VITE_API_BASE_URL + VITE_DEV_JWT)
  // so repeated runs are idempotent. Match case-insensitively.
  const owned = new Set(['VITE_API_BASE_URL', 'VITE_DEV_JWT'])
  const scrub = env
    .split('\n')
    .filter((line) => {
      const key = line.split('=')[0].trim()
      return !owned.has(key) && !/do not commit real tokens/i.test(line)
    })
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0)
    .join('\n')
  const block = `# C-Star dev .env — gitignored, do NOT commit real tokens.\nVITE_API_BASE_URL=http://localhost:8080\nVITE_DEV_JWT=${token}`
  writeFileSync(envPath, `${scrub ? scrub + '\n' : ''}${block}\n`)
  console.log(`[env-token] wrote VITE_DEV_JWT to ${envPath}\n`)
}

console.log('--- dev JWT (' + ttlHours + 'h TTL, sso_id=' + optSsoId + ', name=' + optName + ') ---')
console.log(token)
console.log('')
console.log('To use the one-click "Use VITE_DEV_JWT" login button, put this in .env:')
console.log('  VITE_DEV_JWT=<token>')
console.log('Or regenerate into .env directly with:')
console.log('  npm run dev:token:env')