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

    // Check Procurement / Master
    console.log('Checking Procurement / Master...');
    await dashboardPage.clickProcurementModule();
    await dashboardPage.clickMasterModule();
    
    // Find all links in the sidebar to look for "Route Register"
    const sidebarLinks = page.locator('.accordion-item a');
    const texts = await sidebarLinks.allInnerTexts();
    console.log('Found sidebar links:', texts);
    
    const routeLink = page.locator('a').filter({ hasText: /Route Register|Route/i });
    if (await routeLink.count() > 0) {
        console.log('Found Route Register under current module!');
        await routeLink.first().click();
        await page.waitForLoadState('networkidle');
        await page.screenshot({ path: 'route-register.png' });
        console.log('Took screenshot of Route Register page.');
    } else {
        console.log('Could not find Route Register in Procurement/Master.');
        
        // Check General / Master
        console.log('Checking General / Master...');
        await dashboardPage.clickGeneralModule();
        await dashboardPage.clickMasterModule();
        const genTexts = await page.locator('.accordion-item a').allInnerTexts();
        console.log('General module links:', genTexts);
        
        const routeLinkGen = page.locator('a').filter({ hasText: /Route Register|Route/i });
        if (await routeLinkGen.count() > 0) {
             await routeLinkGen.first().click();
             await page.waitForLoadState('networkidle');
             await page.screenshot({ path: 'route-register.png' });
             console.log('Took screenshot of Route Register page (General).');
        }
    }
});
