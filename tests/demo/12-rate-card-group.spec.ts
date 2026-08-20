import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { RateCardGroupPage, RateCardGroupDetails } from '../../pages/RateCardGroupPage';
import { faker } from '@faker-js/faker';

test('Test Case: Create Rate Card Group with Dynamic Data', async ({ page }) => {
    test.setTimeout(120000);

    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    const rateCardGroupPage = new RateCardGroupPage(page);

    // Step 1: Login
    await page.goto('/home');
    if (page.url().includes('login')) {
        await loginPage.goto();
        await loginPage.login('SuperAdmin', 'SuperAdmin@1234');
    }

    // Step 2: Navigate to Rate Card Group
    // Breadcrumb: Procurement / Rate Card / Rate Card Group
    await dashboardPage.clickProcurementModule();
    await dashboardPage.clickRateCardMenu();
    await dashboardPage.clickRateCardGroup();
    
    await rateCardGroupPage.waitForPageLoad();

    // Step 3: Click Add Rate Card Group
    await rateCardGroupPage.clickAddRateCardGroup();
    
    // Step 4: Fill form with Dynamic Data
    const groupDetails: RateCardGroupDetails = {
        orgName: 'Amul Dairy',
        groupType: 'Purchase', // Common default
        rateCardGroupName: `Group ${faker.commerce.productName()} ${faker.number.int({ min: 100, max: 999 })}`
    };

    console.log('Automating Rate Card Group with details:', groupDetails);
    await rateCardGroupPage.fillRateCardGroupForm(groupDetails);
    
    // Step 5: Submit
    await page.screenshot({ path: 'rate-card-group-form.png' });
    await rateCardGroupPage.clickSubmit();
    
    // Step 6: Verify Success
    await rateCardGroupPage.verifySuccess();

    // Small delay to see success
    await page.waitForTimeout(3000);
});
