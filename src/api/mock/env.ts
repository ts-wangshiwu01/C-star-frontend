/**
 * Mock layer switch.
 *
 * VITE_USE_MOCK defaults to TRUE: when unset or any value other than the
 * literal string "false", the API layer returns mock data and never touches
 * the network. Set VITE_USE_MOCK=false (in .env / .env.local / shell env)
 * AND start the gateway + core-service to use the real backend.
 *
 * Why a string compare: Vite exposes env vars as strings; `import.meta.env`
 * is statically replaced at build time, so this stays a build-time decision.
 */
export function useMock(): boolean {
  return import.meta.env.VITE_USE_MOCK !== 'false'
}
