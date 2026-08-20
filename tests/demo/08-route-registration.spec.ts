import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { RouteRegistrationPage, RouteDetails } from '../../pages/RouteRegistrationPage';
import { faker } from '@faker-js/faker';

test('Test Case: Automate Route Registration with Dynamic Data', async ({ page }) => {
    test.setTimeout(120000);

    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    const routePage = new RouteRegistrationPage(page);

    // Step 1: Login
    await page.goto('/home');
    if (page.url().includes('login')) {
        await loginPage.goto();
        await loginPage.login('SuperAdmin', 'SuperAdmin@1234');
    }

    // Step 2: Navigate to Route Registration
    // Breadcrumb: Procurement / Master / Route Register
    await dashboardPage.clickProcurementModule();
    await dashboardPage.clickMasterModule();
    await dashboardPage.clickRouteRegister();
    
    await routePage.waitForPageLoad();

    // Step 3: Click Add Route
    await routePage.clickAddRoute();
    
    // Step 4: Fill form with Dynamic Data
    const routeDetails: RouteDetails = {
        orgName: 'Amul Dairy',
        unitName: 'Branch Unit 1',
        routeCode: `RT-${faker.number.int({ min: 1000, max: 9999 })}`,
        routeName: `Route ${faker.location.city()} - ${faker.location.street()}`,
        routeType: '__first__',
        state: 'Maharashtra',
        district: '__first__',
        taluka: '__first__',
        village: '__first__',
        areas: faker.location.secondaryAddress()
    };

    console.log('Automating Route Registration with details:', routeDetails);
    await routePage.fillRouteForm(routeDetails);
    
    // Step 5: Submit
    await page.screenshot({ path: 'route-registration-form.png' });
    await routePage.clickSubmit();
    
    // Step 6: Verify Success
    await routePage.verifySuccess();

    // Small delay to see success
    await page.waitForTimeout(3000);
});
