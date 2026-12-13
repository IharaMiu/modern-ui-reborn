import { existsSync } from 'node:fs';

const CANDIDATE_BROWSERS = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/microsoft-edge',
];

export function resolveHeadlessBrowser(): string | null {
  if (process.env.SKIP_BROWSER_TESTS === '1') {
    return null;
  }
  const envBin = process.env.CHROME_BIN?.trim();
  if (envBin) {
    return existsSync(envBin) ? envBin : null;
  }
  for (const candidate of CANDIDATE_BROWSERS) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}
