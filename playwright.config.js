import { defineConfig } from '@playwright/test';
// Runs against the BUILT site (dist) and a real backend. Start the backend first, or set API_CMD to have it started here.
const web = [{ command: 'npm run preview', url: 'http://localhost:4173', reuseExistingServer: true }];
if (process.env.API_CMD) web.unshift({ command: process.env.API_CMD, url: 'http://127.0.0.1:8000/health/ready', reuseExistingServer: true, timeout: 60000 });
export default defineConfig({ testDir: 'tests/e2e', timeout: 240000, workers: 1, expect: { timeout: 20000 }, use: { baseURL: 'http://localhost:4173', viewport: { width: 1440, height: 900 }, launchOptions: { executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] } }, webServer: web });
