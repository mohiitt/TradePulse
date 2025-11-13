/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SYMBOLS?: string;
  // Add more VITE_ variables here if needed
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
