import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { OrganizationRegistrationPage, OrganizationDetails } from '../../pages/OrganizationRegistrationPage';

test('Fill Organization Registration Form in Headed Mode', async ({ page }) => {
    test.setTimeout(120000);

    // Get current date in DD/MM/YYYY format
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const year = today.getFullYear();
    const currentDate = `${day}/${month}/${year}`;

    const orgPage = new OrganizationRegistrationPage(page);

    await page.goto('/home');
    await page.waitForLoadState('networkidle');

    // Fallback: If global auth failed and we are redirected to login, perform login manually
    if (page.url().includes('login')) {
        console.log('Global auth state not recognized. Falling back to manual login.');
        const loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.login('SuperAdmin', 'SuperAdmin@1234');
        await page.waitForURL(/.*dashboard/);
    }

    await page.waitForTimeout(1000);
    await page.locator('a#tab0').click();
    await page.waitForTimeout(1500);
    await page.locator('.accordion-item:has(button:visible)').filter({ hasText: 'Master' }).locator('button.accordion-button').first().click();
    await page.waitForTimeout(1500);
    await page.locator('.accordion-item:has(button:visible)').filter({ hasText: 'Master' }).locator('a').filter({ hasText: /Organization/i }).first().click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    // Click Add button
    await orgPage.clickAddOrganization();
    await page.waitForTimeout(2000);

    // Fill all fields mapped cleanly using our Page Object Model
    const timestamp = Date.now().toString().slice(-4);
    const randomSix = Math.floor(100000 + Math.random() * 900000);
    const randomFour = Math.floor(1000 + Math.random() * 9000);
    const landlineSuffix = Math.floor(1000000 + Math.random() * 9000000); // 7 digits

    const details: OrganizationDetails = {
        orgName: 'Amul Dairy',
        orgType: 'Private Limited',
        landLine: `0721${landlineSuffix}`, // 4 STD + 7 Number = 11 digits
        mobileNo: `9422${randomSix}`,
        emailId: `admin${timestamp}@amravatidairy.co.in`,
        contactPersonName: 'Sanjay Deshmukh',
        contactPersonMob: `9823${randomSix}`,
        cinNo: `U15201MH2023PTC${randomSix}`,
        panNo: `AMRPD${randomFour}F`,
        gstNo: `27AMRPD${randomFour}F1Z5`,
        country: 'India',
        state: 'Maharashtra',
        district: 'Amravati',
        taluka: 'Bhatkuli',
        village: 'Advi',
        orgLatitude: '20.9374',
        orgLongitude: '77.7796',
        orgLocationName: 'Amravati Main Office',
        address: 'Plot No. 45, MIDC Area, Badnera Road, Bhatkuli Road, Amravati',
        registrationDate: currentDate
    };

    // Use the native fill method which now has our robust country/state logic
    await orgPage.fillRegistrationForm(details);

    // Take screenshot to see if fields were filled correctly
    await page.screenshot({ path: 'registration-form-filled.png' });
    await page.waitForTimeout(2000);

    // Submit the form and verify success
    await orgPage.submitForm();
    await orgPage.verifySuccess();

    // Leave the form open briefly so we can see it
    await page.waitForTimeout(3000);
});


