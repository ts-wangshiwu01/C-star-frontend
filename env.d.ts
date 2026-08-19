/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * Mock switch (default true). When unset or any value other than "false",
   * the API layer returns in-memory mock data and never calls the backend.
   * Set to "false" + start the gateway/core-service to use the real API.
   */
  readonly VITE_USE_MOCK: string
  /** Gateway base URL, e.g. http://localhost:8080 (c-star-api-gateway). */
  readonly VITE_API_BASE_URL: string
  /** ALDP SSO entry URL the "Continue with SSO" button redirects to. 待 SSO 团队提供. */
  readonly VITE_SSO_LOGIN_URL: string
  /** Dev-only: a pre-signed ALDP JWT for local testing against gateway mock mode. */
  readonly VITE_DEV_JWT: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
