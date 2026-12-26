import { defineConfig, devices } from '@playwright/test'

const port = 3123

/** Runs against a production build: `npm run build` first. */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: 'list',
  use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${port}` },
  webServer: {
    command: `npm run start -- -p ${port}`,
    port,
    // No key: whatever a test forgets to mock can never reach the paid model.
    env: { OPENROUTER_API_KEY: '' },
  },
})
