import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import * as fs from 'fs';
import * as path from 'path';

const authFile = 'playwright/.auth/user.json';

setup('authenticate', async ({ page }) => {
  const dir = path.dirname(authFile);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  // 1. Try to reuse session if it's "fresh" (less than 45 mins old)
  if (fs.existsSync(authFile)) {
    try {
      const stats = fs.statSync(authFile);
      const ageInMinutes = (new Date().getTime() - stats.mtime.getTime()) / (1000 * 60);

      if (ageInMinutes < 45) {
        console.log(`Session file is ${Math.round(ageInMinutes)} mins old. Checking validity...`);
        
        // Load state into current context for validation
        const state = JSON.parse(fs.readFileSync(authFile, 'utf8'));
        await page.context().addCookies(state.cookies);
        
        // Note: localStorage needs to be handled manually if we want to check it here,
        // but often cookies are enough for the initial redirect check.
        
        await page.goto('/home');
        await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
        
        const isLoginPage = page.url().includes('login');
        const hasExpiredMessage = await page.locator('text=/session expired/i').isVisible();
        
        if (!isLoginPage && !hasExpiredMessage) {
          console.log('Session is still valid.');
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
  await loginPage.login('SuperAdmin', 'SuperAdmin@1234');
  
  // Wait for dashboard indicator to confirm login
  // tab0 is the General module which is usually present on dashboard
  const dashboardIndicator = page.locator('a#tab0, .sidebar-item, .navbar-brand').first();
  await dashboardIndicator.waitFor({ state: 'visible', timeout: 30000 });
  
  await page.waitForURL(/.*dashboard|.*home/, { timeout: 15000 });
  
  // 3. Save storage state (this captures cookies AND localStorage)
  await page.context().storageState({ path: authFile });
  console.log('Authentication successful. Session saved permanently.');
});
