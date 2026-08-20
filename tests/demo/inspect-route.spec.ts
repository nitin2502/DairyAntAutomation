import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';

test('Locate Route Register', async ({ page }) => {
    test.setTimeout(180000);

    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await page.goto('/home');
    if (page.url().includes('login')) {
        await loginPage.goto();
        await loginPage.login('SuperAdmin', 'SuperAdmin@1234');
    }

    await dashboardPage.clickProcurementModule();
    await dashboardPage.clickMasterModule();
    
    const routeLink = page.locator('a').filter({ hasText: /Route Register/i }).first();
    await routeLink.waitFor({ state: 'visible', timeout: 10000 });
    await routeLink.click();
    await page.waitForLoadState('networkidle');

    // Click Add button
    const addButton = page.locator('button:visible, a:visible').filter({ hasText: /Add/i }).last();
    await addButton.click();
    await page.waitForTimeout(3000);

    const labels = await page.locator('mat-label').allInnerTexts();
    console.log('Labels:', labels);
});
