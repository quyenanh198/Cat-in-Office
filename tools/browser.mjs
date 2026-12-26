import { createRequire } from 'node:module';
const need = p => createRequire(p)('playwright');
export const { chromium } = (() => { try { return need(import.meta.url); } catch { return need(process.env.HOME + '/macmini-hub/apps/ntvv/package.json'); } })();
export const URL0 = process.env.URL || 'http://localhost:8790';
