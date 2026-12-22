/// <reference types="vite/client" />

interface ImportMetaEnv {
  // Where the chat gets its answers: "live" asks `csrag serve`, "replay" plays back recorded ones.
  readonly VITE_SOURCE: 'live' | 'replay'
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
