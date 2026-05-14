import { test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { FarmerRegistrationPage, FarmerDetails } from '../pages/FarmerRegistrationPage';
import { faker } from '@faker-js/faker';

test('Test Case: Automate Farmer Registration with Dynamic Data', async ({ page }) => {
    test.setTimeout(180000); // 3-minute timeout for more complex forms

    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    const farmerPage = new FarmerRegistrationPage(page);

    // Step 1: Login Check - Ensure we are authenticated
    await page.goto('/home');

    // Check if we are redirected to login or if dashboard is not loading properly
    // Using a more robust check for a dashboard indicator
    const dashboardVisible = await page.locator('a#tab0, .sidebar-item').first().isVisible({ timeout: 10000 }).catch(() => false);

    if (page.url().includes('login') || !dashboardVisible) {
        console.log('Session expired or not logged in. Redirecting to login page...');
        await loginPage.goto();
        await loginPage.login('SuperAdmin', 'SuperAdmin@1234');
        await page.waitForURL(/.*dashboard/);
    }

    // Step 2: Navigate to Farmer Registration
    // Breadcrumb: Procurement / Master / Add Farmer
    await dashboardPage.clickProcurementModule();
    await dashboardPage.clickMasterModule();
    await dashboardPage.clickFarmerRegister();

    await farmerPage.waitForPageLoad();

    // Step 3: Click Add Farmer
    await farmerPage.clickAddFarmer();

    // Step 4: Fill form with Dynamic Data
    const farmerDetails: FarmerDetails = {
        orgName: 'Amul Dairy Pvt Ltd',
        unitName: 'Branch Unit 1',
        nameInEnglish: (faker.person.firstName() + ' ' + faker.person.lastName()).replace(/[^a-zA-Z\s]/g, ''),
        nameInRegional: 'नाम ' + faker.person.firstName() + ' ' + Date.now().toString().slice(-4),
        category: 'Individual',
        contactNumber: '9' + faker.string.numeric(9),
        email: faker.internet.email(),
        gender: faker.helpers.arrayElement(['Male', 'Female']),
        directTankerPurchase: faker.datatype.boolean(),

        state: 'Maharashtra',
        district: 'Solapur',
        taluka: 'Madha',
        village: 'Madha',
        address: faker.location.streetAddress(),

        rateCardGroup: '__first__',
        route: '__first__',

        bankName: '__first__',
        accountHolderName: faker.person.fullName().toUpperCase(),
        accountType: '__first__',
        accountNumber: faker.finance.accountNumber(),
        ifscCode: 'ICIC000' + faker.string.numeric(4), // Realistic ICICI format
        branchName: faker.location.city(),

        panNo: faker.string.alpha({ length: 5, casing: 'upper' }) + faker.string.numeric(4) + faker.string.alpha({ length: 1, casing: 'upper' }),
        aadharNo: faker.string.numeric(12),
        nddbFarmerID: faker.string.numeric(12),
        agriStackID: faker.string.numeric(14)
    };

    console.log('Automating Farmer Registration with details:', farmerDetails);
    await farmerPage.fillFarmerForm(farmerDetails);

    // Step 5: Screen capture before submission
    await page.screenshot({ path: 'farmer-registration-form.png', fullPage: true });

    // Step 6: Submit
    await farmerPage.clickSubmit();

    // Step 7: Verify Success
    await farmerPage.verifySuccess();

    // Small delay to see success toast
    await page.waitForTimeout(3000);
});
