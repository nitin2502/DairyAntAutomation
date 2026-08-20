import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { CreateRateCardPage, CreateRateCardDetails } from '../../pages/CreateRateCardPage';
import { faker } from '@faker-js/faker';

const milkTypes = ['Buffalo', 'Cow', 'Kovale Dudh', 'Mix Milk'];

test.describe('Create Rate Card Registration', () => {

    test('Test Case: Automate Create Rate Card for all milk types', async ({ page }) => {
        test.setTimeout(300000); // giving plenty of time for 4 loops

        const loginPage = new LoginPage(page);
        const dashboardPage = new DashboardPage(page);
        const createRateCardPage = new CreateRateCardPage(page);

        // Step 1: Login
        await page.goto('/home');
        if (page.url().includes('login')) {
            await loginPage.goto();
            await loginPage.login('SuperAdmin', 'SuperAdmin@1234');
        }

        // Navigate once to Create Rate Card
        // Breadcrumb: Procurement / Rate Card / Create Rate Card
        await dashboardPage.clickProcurementModule();
        await dashboardPage.clickRateCardMenu();
        await dashboardPage.clickCreateRateCard();

        await createRateCardPage.waitForPageLoad();

        for (const milkType of milkTypes) {
            console.log(`\n--- Automating Rate Card for Milk Type: ${milkType} ---`);

            // Step 2: Click Add Rate Card
            await createRateCardPage.clickAddRateCard();

            // Step 3: Fill form with Dynamic Data
            const rateCardDetails: CreateRateCardDetails = {
                orgName: 'Amul Dairy',
                milkType: milkType,
                baseFat: '3.5',
                baseSnf: '8.5',
                baseRate: faker.number.int({ min: 25, max: 40 }).toString(),
                groupType: '__first__',
                fatFrom: '3',
                fatTo: '5',
                fatRate: '0.5',
                snfFrom: '6',
                snfTo: '9',
                snfRate: '0.6'
            };

            console.log('Automating Create Rate Card with details:', rateCardDetails);
            await createRateCardPage.fillRateCardForm(rateCardDetails);

            // Step 4: Submit
            await page.screenshot({ path: `create-rate-card-${milkType.replace(' ', '-')}.png` });
            await createRateCardPage.clickSubmit();

            // Step 5: Verify Success
            await createRateCardPage.verifySuccess();

            // Small delay before creating the next one
            await page.waitForTimeout(3000);

            // Note: After submission, the form either resets or closes, 
            // but the page stays at the list view. Ensure we wait for the add button to be visible again.
            await createRateCardPage.addRateCardButton.waitFor({ state: 'visible' });
        }
    });

});
