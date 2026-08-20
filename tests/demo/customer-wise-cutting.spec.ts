import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { CustomerWiseCuttingPage, CustomerWiseCuttingDetails } from '../../pages/CustomerWiseCuttingPage';
import { faker } from '@faker-js/faker';

// We can loop over customers or just run once since milk type isn't applicable here
const customers = ['__first__']; // Using first available customer

test.describe('Customer Wise Cutting', () => {

    test('Test Case: Automate Customer Wise Cutting', async ({ page }) => {
        test.setTimeout(300000); 

        const loginPage = new LoginPage(page);
        const dashboardPage = new DashboardPage(page);
        const cuttingPage = new CustomerWiseCuttingPage(page);

        // Step 1: Login
        await page.goto('/home');
        if (page.url().includes('login')) {
            await loginPage.goto();
            await loginPage.login('SuperAdmin', 'SuperAdmin@1234');
        }

        // Navigate once to Customer Wise Cutting
        await dashboardPage.clickProcurementModule();
        await dashboardPage.clickRateCardMenu();
        await dashboardPage.clickCustomerWiseCutting();
        
        await cuttingPage.waitForPageLoad();

        for (const customer of customers) {
            console.log(`\n--- Automating Customer Wise Cutting for Customer: ${customer} ---`);

            // Step 2: Click Add Button
            await cuttingPage.clickAdd();
            
            // Step 3: Fill form with Dynamic Data
            const details: CustomerWiseCuttingDetails = {
                orgName: 'Amul Dairy',
                unitName: 'Branch Unit 1',
                customerName: customer,
                advanceAmount: faker.number.int({ min: 50, max: 200 }).toString(),
                advanceType: 'Percentage',
                fodderAmount: faker.number.int({ min: 50, max: 200 }).toString(),
                fodderType: 'Percentage'
            };

            console.log('Automating Customer Wise Cutting with details:', details);
            await cuttingPage.fillForm(details);
            
            // Step 4: Submit
            await page.screenshot({ path: `customer-wise-cutting.png` });
            await cuttingPage.clickSubmit();
            
            // Step 5: Verify Success
            await cuttingPage.verifySuccess();

            // Small delay before next loop iteration (if any)
            await page.waitForTimeout(3000);
            
            // Ensure we wait for the add button to be visible again if there's another loop iteration
            await cuttingPage.addButton.waitFor({ state: 'visible' }).catch(() => {});
        }
    });

});
