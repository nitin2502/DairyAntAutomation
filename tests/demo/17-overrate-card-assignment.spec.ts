import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { OverrateCardAssignmentPage, OverrateCardAssignmentDetails } from '../../pages/OverrateCardAssignmentPage';

const milkTypes = ['Buffalo', 'Cow', 'Kovale Dudh', 'Mix Milk'];

test.describe('Overrate Card Assignment', () => {

    test('Test Case: Automate Overrate Card Assignment for all milk types', async ({ page }) => {
        test.setTimeout(300000); // plenty of time for 4 loops

        const loginPage = new LoginPage(page);
        const dashboardPage = new DashboardPage(page);
        const assignmentPage = new OverrateCardAssignmentPage(page);

        // Step 1: Login
        await page.goto('/home');
        if (page.url().includes('login')) {
            await loginPage.goto();
            await loginPage.login('SuperAdmin', 'SuperAdmin@1234');
        }

        // Navigate once to Overrate Card Assignment
        // Breadcrumb: Procurement / FAT Based Overrate / Overrate Card Assignment
        await dashboardPage.clickProcurementModule();
        await dashboardPage.clickFatBasedOverrateMenu();
        await dashboardPage.clickOverrateCardAssignment();

        await assignmentPage.waitForPageLoad();

        for (const milkType of milkTypes) {
            console.log(`\n--- Automating Overrate Card Assignment for Milk Type: ${milkType} ---`);

            // Step 2: Click Assign Overrate Card button
            await assignmentPage.clickAddAssignment();

            // Build today's date in DD/MM/YYYY format (required by ERP to filter overrate cards)
            const today = new Date();
            const dd = String(today.getDate()).padStart(2, '0');
            const mm = String(today.getMonth() + 1).padStart(2, '0');
            const yyyy = today.getFullYear();
            const dateStr = `${dd}/${mm}/${yyyy}`;

            // Step 3: Build form data
            const assignmentDetails: OverrateCardAssignmentDetails = {
                orgName: 'Amul Dairy',
                milkType: milkType,
                shiftType: '__first__',          // picks first shift (e.g. All / Purchase)
                groupType: '__first__',          // picks first group type (e.g. Purchase)
                applicableDate: dateStr,              // REQUIRED: ERP uses date to load overrate card list
                overrateCardName: '__first__',          // auto-generated name — picks first available
                overrateCardGroupName: '__first__',          // picks first overrate card group
                unitNamesToSelect: ['Branch Unit 1'],    // unit to assign — adjust as needed
            };


            console.log('Automating Overrate Card Assignment with details:', assignmentDetails);
            await assignmentPage.fillAssignmentForm(assignmentDetails);

            // Step 4: Screenshot + Submit
            await page.screenshot({ path: `overrate-card-assignment-${milkType.replace(' ', '-')}.png` });
            await assignmentPage.clickSubmit();

            // Step 5: Verify Success
            await assignmentPage.verifySuccess();

            // Small delay before next iteration
            await page.waitForTimeout(3000);

            // Wait for list page to be ready again
            await assignmentPage.addAssignmentButton.waitFor({ state: 'visible' });
        }
    });

});
