import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { CustomerRegistrationPage, CustomerDetails } from '../../pages/CustomerRegistrationPage';
import { faker } from '@faker-js/faker';

test('Test Case: Automate Customer Registration with Dynamic Data', async ({ page }) => {
    test.setTimeout(180000); 

    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    const customerPage = new CustomerRegistrationPage(page);

    // Step 1: Login Check
    await page.goto('/home');
    const dashboardVisible = await page.locator('a#tab0, .sidebar-item').first().isVisible({ timeout: 10000 }).catch(() => false);

    if (page.url().includes('login') || !dashboardVisible) {
        console.log('Session expired or not logged in. Redirecting to login page...');
        await loginPage.goto();
        await loginPage.login('SuperAdmin', 'SuperAdmin@1234');
        await page.waitForURL(/.*dashboard/);
    }

    // Step 2: Navigate to Customer Registration
    // Path: Procurement / Master / Customer Register
    await dashboardPage.clickProcurementModule();
    await dashboardPage.clickMasterModule();
    await dashboardPage.clickCustomerRegister();

    await customerPage.waitForPageLoad();

    // Step 3: Click Add Customer
    await customerPage.clickAddCustomer();

    // Step 4: Fill form with Dynamic Data
    const customerDetails: CustomerDetails = {
        orgName: 'Amul Dairy',
        unitName: 'Doodh Sankalan Kendra',
        nameInEnglish: (faker.person.firstName() + ' ' + faker.person.lastName()).replace(/[^a-zA-Z\s]/g, ''),
        nameInRegional: 'नाम ' + faker.person.firstName() + ' ' + Date.now().toString().slice(-4),
        category: 'Individual',
        contactNumber: '9' + faker.string.numeric(9),
        email: faker.internet.email(),
        isBulk: faker.datatype.boolean(),
        billType: faker.helpers.arrayElement(['Prepaid', 'Postpaid']),
        priceGroup: '__first__',

        state: 'Maharashtra',
        district: 'Solapur',
        taluka: 'Madha',
        village: 'Madha',
        address: faker.location.streetAddress(),

        bankName: '__first__',
        accountHolderName: faker.person.fullName().toUpperCase(),
        accountType: '__first__',
        accountNumber: faker.finance.accountNumber(),
        ifscCode: 'ICIC000' + faker.string.numeric(4),
        branchName: faker.location.city(),

        panNo: faker.string.alpha({ length: 5, casing: 'upper' }) + faker.string.numeric(4) + faker.string.alpha({ length: 1, casing: 'upper' }),
        aadharNo: faker.string.numeric(12)
    };

    console.log('Automating Customer Registration with details:', customerDetails);
    await customerPage.fillCustomerForm(customerDetails);

    // Step 5: Screen capture before submission
    await page.screenshot({ path: 'customer-registration-form.png', fullPage: true });

    // Step 6: Submit
    await customerPage.clickSubmit();

    // Step 7: Verify Success
    await customerPage.verifySuccess();

    // Small delay to see success toast
    await page.waitForTimeout(3000);
});
