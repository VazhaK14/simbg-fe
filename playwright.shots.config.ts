import base from './playwright.config'
import { defineConfig } from '@playwright/test'
export default defineConfig({ ...base, reporter: [['line']], outputDir: process.env.SHOTS_DIR, use: { ...base.use, screenshot: { mode: 'on', fullPage: true }, viewport: { width: 1440, height: 900 } } })
