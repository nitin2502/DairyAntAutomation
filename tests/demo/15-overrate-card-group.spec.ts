import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { OverrateCardGroupPage, OverrateCardGroupDetails } from '../../pages/OverrateCardGroupPage';
import { faker } from '@faker-js/faker';

test.describe('Overrate Card Group', () => {

    test('Test Case: Automate Overrate Card Group Creation', async ({ page }) => {
        test.setTimeout(120000); 

        const loginPage = new LoginPage(page);
        const dashboardPage = new DashboardPage(page);
        const groupPage = new OverrateCardGroupPage(page);

        // Step 1: Login
        await page.goto('/home');
        if (page.url().includes('login')) {
            await loginPage.goto();
            await loginPage.login('SuperAdmin', 'SuperAdmin@1234');
        }

        // Navigate once to Overrate Card Group
        await dashboardPage.clickProcurementModule();
        await dashboardPage.clickFatBasedOverrateMenu();
        await dashboardPage.clickOverrateCardGroup();
        
        await groupPage.waitForPageLoad();

        console.log(`\n--- Automating Overrate Card Group ---`);

        // Step 2: Click Add Button
        await groupPage.clickAdd();
        
        // Generate a dynamic group name
        const randomName = `ORG-FAT-${faker.number.int({ min: 1000, max: 9999 })}`;

        // Step 3: Fill form with Dynamic Data
        const details: OverrateCardGroupDetails = {
            orgName: 'Amul Dairy',
            groupType: 'Purchase', // Using text from screenshot
            groupName: randomName
        };

        console.log('Automating Overrate Card Group with details:', details);
        await groupPage.fillForm(details);
        
        // Step 4: Submit
        await page.screenshot({ path: `overrate-card-group.png` });
        await groupPage.clickSubmit();
        
        // Step 5: Verify Success
        await groupPage.verifySuccess();

        await page.waitForTimeout(3000);
    });

});
