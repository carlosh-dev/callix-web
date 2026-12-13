/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly CALLIX_API_URL?: string;
  readonly CALLIX_POSTHOG_TOKEN?: string;
  readonly CALLIX_POSTHOG_HOST?: string;
  readonly CALLIX_CONTENTSQUARE_TAG_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
