import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npx next dev -p ${PORT}`,
    url: `http://localhost:${PORT}/ko`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      DATA_BACKEND: 'local',
      LOCAL_DATA_DIR: '.data/e2e',
      TRANSLATOR: 'fake',
      ADMIN_ACCOUNTS: 'a@test.com:pw,b@test.com:pw',
      SESSION_SECRET: 'test-secret',
    },
  },
});
