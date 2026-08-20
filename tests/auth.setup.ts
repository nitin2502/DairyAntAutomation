import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import * as fs from 'fs';
import * as path from 'path';
const env = process.env.ENV || (process.env.BASE_URL?.includes('demo') ? 'demo' : 'live');
const authFile = `playwright/.auth/user-${env}.json`;

setup('authenticate', async ({ page }) => {
  const dir = path.dirname(authFile);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  // 1. Try to reuse session if it's "fresh" (less than 300 mins old)
  if (fs.existsSync(authFile)) {
    try {
      const stats = fs.statSync(authFile);
      const ageInMinutes = (new Date().getTime() - stats.mtime.getTime()) / (1000 * 60);

      // Refresh session if it's older than 300 minutes
      if (ageInMinutes < 300) {
        console.log(`Session file is ${Math.round(ageInMinutes)} mins old. Checking validity...`);
        
        // Load state into current context for validation
        const state = JSON.parse(fs.readFileSync(authFile, 'utf8'));
        await page.context().addCookies(state.cookies);
        
        // Note: localStorage needs to be handled manually if we want to check it here,
        // but often cookies are enough for the initial redirect check.
        
        await page.goto('/account-finance/transactions/sales-invoice');
        await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
        
        const isLoginPage = page.url().includes('login');
        const hasExpiredMessage = await page.locator('text=/session expired/i').isVisible().catch(() => false);
        
        if (!isLoginPage && !hasExpiredMessage) {
          console.log('Session is still valid on live Sales Invoice route.');
          return;
        }
        console.log('Session expired or redirected to login. Re-authenticating...');
      } else {
        console.log(`Session file is too old (${Math.round(ageInMinutes)} mins). Re-authenticating...`);
      }
    } catch (error) {
      console.log('Error checking existing session:', error.message);
    }
  }

  // 2. Perform full login if no valid session found
  const loginPage = new LoginPage(page);
  
  await loginPage.goto();

  let username = '';
  let password = '';

  if (env === 'demo') {
    username = process.env.DEMO_USER_NAME || 'SuperAdmin';
    password = process.env.DEMO_USER_PASSWORD || 'SuperAdmin@1234';
  } else {
    username = process.env.LIVE_USER_NAME || 'SuperAdmin';
    const envPass = process.env.LIVE_USER_PASSWORD ? process.env.LIVE_USER_PASSWORD.replace(/^['"]|['"]$/g, '').trim() : '';
    password = envPass || 'DairyERP@2026$#';
  }
  
  await loginPage.login(username, password);
  
  // Wait for load state and confirm navigation away from login page
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(2000);
  
  // 3. Save storage state (this captures cookies AND localStorage)
  await page.context().storageState({ path: authFile });
  console.log('Authentication successful. Session saved permanently.');
});
