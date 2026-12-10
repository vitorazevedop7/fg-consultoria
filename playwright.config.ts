import { defineConfig, devices } from "@playwright/test";

// Testes de ponta a ponta do site estático.
// Por padrão testam o build local (`out/`, servido em :4173). Para testar o site
// publicado: BASE_URL=https://fgconsultoria.fgconsultoria-site.workers.dev npm run test:e2e:remote
const remote = process.env.BASE_URL;
const baseURL = remote ?? "http://localhost:4173";

const functional = [
  { name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  // No Windows com o Smart App Control ligado, o Firefox do Playwright (não assinado)
  // é bloqueado. Lá ele só roda com PW_FIREFOX=1; em Linux/macOS/CI roda sempre.
  ...(process.platform !== "win32" || process.env.PW_FIREFOX
    ? [{ name: "firefox", use: { ...devices["Desktop Firefox"], viewport: { width: 1440, height: 900 } } }]
    : []),
  { name: "webkit", use: { ...devices["Desktop Safari"], viewport: { width: 1440, height: 900 } } },
  { name: "mobile-chrome", use: { ...devices["Pixel 7"] } },
  { name: "mobile-safari", use: { ...devices["iPhone 14"] } },
  { name: "tablet", use: { ...devices["iPad (gen 7)"] } },
];

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 45_000,
  expect: { timeout: 8_000 },
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    ...functional.map((p) => ({ ...p, testIgnore: /performance\.spec/ })),
    // Medições de tempo só valem sem dezenas de navegadores disputando a CPU:
    // rodam depois de todo o resto, uma de cada vez.
    {
      name: "perf",
      testMatch: /performance\.spec/,
      fullyParallel: false,
      dependencies: functional.map((p) => p.name),
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: remote
    ? undefined
    : {
        command: "node tests/static-server.mjs 4173",
        url: "http://localhost:4173",
        reuseExistingServer: !process.env.CI,
        timeout: 30_000,
      },
});
