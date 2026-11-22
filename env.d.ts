/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_MBG1_API_URL?: string
  readonly VITE_MBG2_API_URL?: string
  readonly VITE_MBG3_API_URL?: string
  readonly VITE_MBG4_API_URL?: string
  readonly VITE_MBG5_API_URL?: string
  readonly VITE_PROFILE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}