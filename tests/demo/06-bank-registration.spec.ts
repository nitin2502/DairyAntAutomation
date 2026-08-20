import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { BankMasterPage } from '../../pages/BankMasterPage';

test('Test Case: Register Bank Master (Post Organization Creation)', async ({ page }) => {
    test.setTimeout(120000);

    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    const bankPage = new BankMasterPage(page);

    // Step 1: Navigate to the application and ensure we are logged in
    await page.goto('/home');
    await page.waitForLoadState('networkidle');

    // Fallback if not logged in
    if (page.url().includes('login')) {
        await loginPage.goto();
        await loginPage.login('SuperAdmin', 'SuperAdmin@1234');
        await page.waitForURL(/.*dashboard/);
    }

    // Step 2: Navigate to Bank Register Master section
    await dashboardPage.clickGeneralModule();
    await dashboardPage.clickMasterModule();
    await dashboardPage.clickBankMaster();
    
    await bankPage.waitForPageLoad();

    // Step 3: Click on the “Add Bank” button
    await bankPage.clickAddBank();

    // Step 4: From the Organization dropdown, select the most recently created organization
    await bankPage.selectMostRecentOrganization();

    // Step 5: Enter a valid Bank Name (Textbox with Tab trigger)
    await bankPage.enterBankName('HDFC BANK');

    // Step 6: Enter valid Bank details
    const uniqueId = Math.floor(1000 + Math.random() * 9000);
    const bankDetails = {
        accountNo: `50100${Date.now().toString().slice(-8)}`,
        ifsc: `HDFC000${uniqueId}`,
        branch: `Main Corporate Branch ${uniqueId}`
    };
    await bankPage.enterBankDetails(bankDetails);

    // Step 6: Click on Save / Submit button
    await bankPage.clickSave();

    // Step 7: Verify success
    await bankPage.verifySuccess();

    // Brief wait to see result
    await page.waitForTimeout(2000);
});
