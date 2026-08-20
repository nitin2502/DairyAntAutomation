import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { RateCardAssignmentPage, RateCardAssignmentDetails } from '../../pages/RateCardAssignmentPage';

const milkTypes = ['Buffalo', 'Cow', 'Kovale Dudh', 'Mix Milk'];

test.describe('Rate Card Assignment', () => {

    test('Test Case: Automate Rate Card Assignment for all milk types', async ({ page }) => {
        test.setTimeout(300000); // giving plenty of time for loops

        const loginPage = new LoginPage(page);
        const dashboardPage = new DashboardPage(page);
        const assignmentPage = new RateCardAssignmentPage(page);

        // Step 1: Login
        await page.goto('/home');
        if (page.url().includes('login')) {
            await loginPage.goto();
            await loginPage.login('SuperAdmin', 'SuperAdmin@1234');
        }

        // Navigate once to Rate Card Assignment
        await dashboardPage.clickProcurementModule();
        await dashboardPage.clickRateCardMenu();
        await dashboardPage.clickRateCardAssignment();
        
        await assignmentPage.waitForPageLoad();

        for (const milkType of milkTypes) {
            console.log(`\n--- Automating Rate Card Assignment for Milk Type: ${milkType} ---`);

            // Step 2: Click Add Assignment Button
            await assignmentPage.clickAddAssignment();
            
            // Generate a date for 'Applicable Date' if needed, e.g. 01/04/2026
            const today = new Date();
            const dateStr = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;

            // Step 3: Fill form with Dynamic Data
            const assignmentDetails: RateCardAssignmentDetails = {
                orgName: 'Amul Dairy',
                milkType: milkType,
                shiftType: 'All',
                groupType: '__first__', // e.g. Purchase
                rateCardName: '__first__', // Dynamically pick the first matching rate card
                rateCardGroupName: '__first__', // Dynamically pick the first group
                unitNamesToSelect: ['Branch Unit 1'] // Example from screenshot, can be changed
            };

            console.log('Automating Rate Card Assignment with details:', assignmentDetails);
            await assignmentPage.fillAssignmentForm(assignmentDetails);
            
            // Step 4: Submit
            await page.screenshot({ path: `rate-card-assignment-${milkType.replace(' ', '-')}.png` });
            await assignmentPage.clickSubmit();
            
            // Step 5: Verify Success
            await assignmentPage.verifySuccess();

            // Small delay before creating the next one
            await page.waitForTimeout(3000);
            
            // Note: After submission, the form either resets or closes.
            // Ensure we wait for the add button to be visible again.
            await assignmentPage.addAssignmentButton.waitFor({ state: 'visible' });
        }
    });

});
