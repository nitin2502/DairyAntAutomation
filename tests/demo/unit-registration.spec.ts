import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { UnitRegistrationPage, UnitDetails } from '../../pages/UnitRegistrationPage';
import { faker } from '@faker-js/faker';

test('Test Case: Register Unit Master with Dynamic Data', async ({ page }) => {
    test.setTimeout(180000);

    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    const unitRegPage = new UnitRegistrationPage(page);

    // Step 1: Login
    await page.goto('/home');
    if (page.url().includes('login')) {
        await loginPage.goto();
        await loginPage.login('SuperAdmin', 'SuperAdmin@1234');
    }

    // Step 2: Navigate to Unit Register
    await dashboardPage.clickProcurementModule();
    await dashboardPage.clickMasterModule();
    await dashboardPage.clickUnitRegister();
    
    await unitRegPage.waitForPageLoad();

    // Step 3: Click Add Unit
    await unitRegPage.clickAddUnit();
    
    // Step 4: Generate Dynamic Data using Faker
    const today = new Date();
    const formattedDate = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;
    
    const expiryDate = new Date();
    expiryDate.setMonth(today.getMonth() + 1);
    const formattedExpiry = `${String(expiryDate.getDate()).padStart(2, '0')}/${String(expiryDate.getMonth() + 1).padStart(2, '0')}/${expiryDate.getFullYear()}`;

    const unitDetails: UnitDetails = {
        orgName: 'Amul Dairy', // Pick first organization
        unitName: 'Branch Unit 1',
        parentUnit: '__first__',
        mccCode: faker.number.int({ min: 1000, max: 9999 }).toString(),
        category: '__first__',
        unitType: 'Branch',
        regDate: formattedDate,
        state: 'Maharashtra',
        district: 'Solapur',
        taluka: 'Madha',
        village: 'Madha',
        address: faker.location.secondaryAddress(),
        location: faker.location.city() + ' Main Office',
        contactPerson: faker.person.fullName(),
        mobile: '9' + faker.string.numeric(9),
        email: faker.internet.email(),
        fssaiNo: faker.string.numeric(14),
        fssaiStart: formattedDate,
        fssaiExpiry: formattedExpiry
    };

    console.log('Automating Unit Registration with Dynamic Data:', unitDetails);
    await unitRegPage.fillUnitForm(unitDetails);
    
    // Step 5: Final Submission
    await page.screenshot({ path: 'unit-registration-dynamic.png' });
    await unitRegPage.clickSubmit();
    
    // Step 6: Success Check
    await unitRegPage.verifySuccess();

    await page.waitForTimeout(3000);
});
