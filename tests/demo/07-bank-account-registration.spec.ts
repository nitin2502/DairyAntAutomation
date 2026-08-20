import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { BankAccountMasterPage } from '../../pages/BankAccountMasterPage';

test('Test Case: Register Bank Account Master (Post Bank Creation)', async ({ page }) => {
    test.setTimeout(120000);

    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    const bankAccountPage = new BankAccountMasterPage(page);

    // Step 1: Login
    await page.goto('/home');
    if (page.url().includes('login')) {
        await loginPage.goto();
        await loginPage.login('SuperAdmin', 'SuperAdmin@1234');
    }

    // Step 2: Navigate to Bank Account Register
    await dashboardPage.clickGeneralModule();
    await dashboardPage.clickMasterModule();
    await dashboardPage.clickBankAccountRegister();
    
    await bankAccountPage.waitForPageLoad();

    // Step 3: Organization Selection
    await bankAccountPage.selectMostRecentOrganization();

    // Step 4: Unit Selection (if needed)
    await bankAccountPage.selectFirstUnit();

    // Step 5: Bank Name Selection
    await bankAccountPage.selectRandomBank();

    // Step 6: Enter Account Details with high-entropy dynamic data and pure char branch name
    const bankDetails = {
        holder: 'Testing Account Holder Name', // Simple valid name
        number: `91${Date.now().toString().slice(-10)}`, // 12-digit unique sequence
        branch: 'Main Corporate Branch Office', // ONLY characters, no numbers or symbols
        ifsc: `HDFC000${Math.floor(1000 + Math.random() * 900) + 1}` // Unique IFSC code
    };
    
    await bankAccountPage.enterAccountDetails(bankDetails);

    // Step 7: Click Save
    await bankAccountPage.clickSave();

    // Step 8: Verify Success
    await bankAccountPage.verifySuccess();

    await page.waitForTimeout(2000);
});
