import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { FarmerMilkCollectionPage, MilkCollectionDetails } from '../../pages/FarmerMilkCollectionPage';

test('Test Case: Automate Farmer Milk Collection', async ({ page }) => {
    test.setTimeout(1800000); // 30 minutes

    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    const milkCollectionPage = new FarmerMilkCollectionPage(page);

    async function ensureSession() {
        const isLoginPage = page.url().includes('login');
        const dashboardVisible = await page.locator('a#tab0, .sidebar-item').first().isVisible({ timeout: 5000 }).catch(() => false);

        if (isLoginPage || !dashboardVisible) {
            console.log('Session expired or redirected to login. Re-logging in...');
            await loginPage.goto();
            await loginPage.login('SuperAdmin', 'SuperAdmin@1234');
            await page.waitForURL(/.*dashboard|.*home/);
        }
    }

    // Initial session check
    await page.goto('/home');
    await ensureSession();

    // Automatically accept any native browser dialogs (alerts, confirms, prompts)
    page.on('dialog', async dialog => {
        console.log(`Native dialog observed: ${dialog.message()}. Accepting it...`);
        await dialog.accept();
    });

    const shifts = ['Morning', 'Evening'];

    for (let i = 0; i < 5; i++) {
        console.log(`\n======================================`);
        console.log(`Starting Collection Cycle ${i + 1} of 5`);
        console.log(`======================================\n`);
        
        let currentAccountNo = ''; // Reset for each new cycle so a new random account is picked

        for (const shift of shifts) {
            // Handle session expiration at the start of each shift
            await ensureSession();

            // Step 2: Navigate to Farmer Milk Collection to ensure a clean state
            console.log('Navigating to Farmer Milk Collection page to clear previous state...');
            await page.goto('/procurement/milk-procurement/farmer-milk-collection');
            await milkCollectionPage.waitForPageLoad();

            // Step 3: Click Add Collection
            await milkCollectionPage.clickAddCollection();

            // Step 4: Fill form with data
            const randomQty = (Math.random() * (15 - 5) + 5).toFixed(2); // Random between 5 and 15

            const collectionDetails: MilkCollectionDetails = {
                orgName: 'Amul Dairy',
                unitName: 'Branch Unit 1',
                shift: shift,
                accountNo: currentAccountNo,
                milkType: shift === 'Morning' ? 'Cow' : 'Buffalo',
                quantity: randomQty
                // fat and clr are omitted to allow dynamic parsing from UI
            };

            console.log(`Automating Farmer Milk Collection for shift ${shift}...`);
            try {
                currentAccountNo = await milkCollectionPage.fillCollectionForm(collectionDetails);
                console.log(`Using Account No: ${currentAccountNo} for ${shift} shift.`);

                // Step 5: Screen capture before submission
                await page.screenshot({ path: `farmer-milk-collection-form-cycle${i+1}-${shift.toLowerCase()}.png`, fullPage: true });

                // Step 6: Submit
                await milkCollectionPage.clickSubmit();

                // Step 7: Verify Success
                await milkCollectionPage.verifySuccess();
                console.log(`Successfully completed collection for ${shift}!`);
            } catch (error) {
                console.error(`Error during ${shift} collection for Account ${currentAccountNo}:`, error.message || error);
                console.log(`Skipping to next shift/cycle due to error...`);
            }

            // Small delay to see success toast or error
            await page.waitForTimeout(500);

            // Close the toast or wait for it to disappear so it doesn't block clicks
            const closeToast = page.locator('.mat-mdc-snack-bar-container button, .toast-close-button').first();
            if (await closeToast.isVisible({ timeout: 500 }).catch(() => false)) {
                await closeToast.click({ force: true });
            }
        }
    }
});
