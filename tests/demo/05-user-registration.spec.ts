import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { UserRegistrationPage } from '../../pages/UserRegistrationPage';

test('Test Case: Register User Master', async ({ page }) => {
    test.setTimeout(120000);

    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    const userRegPage = new UserRegistrationPage(page);

    // Step 1: Check session and login if necessary
    await page.goto('/home');
    if (page.url().includes('login')) {
        console.log('Session state NOT effective. Redirected to login. Logging in manually...');
        await loginPage.goto();
        await loginPage.login('SuperAdmin', 'SuperAdmin@1234');
    } else {
        console.log('Session state effective. Page loaded:', page.url());
    }

    // Step 2: Navigate to User Register
    await dashboardPage.clickGeneralModule();
    await dashboardPage.clickMasterModule();
    await dashboardPage.clickUserRegister();
    
    await userRegPage.waitForPageLoad();

    // Step 3: Click Add User button
    await userRegPage.clickAddUser();
    
    // Step 4: Fill the dynamic data
    const uniqueId = Math.random().toString(36).substring(7).toUpperCase();
    
    // Generate random character-only string for uniqueness in Name field
    const charPool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const randomSuffix = Array.from({length: 5}, () => charPool.charAt(Math.floor(Math.random() * charPool.length))).join('');
    
    // Valid 10-digit mobile number starting with 9
    const mobileNum = `98${Math.floor(10000000 + Math.random() * 90000000)}`;
    
    const userDetails = {
        name: `Gorakh Godase ${randomSuffix}`,
        mobile: mobileNum,
        email: `gorakh${uniqueId}@example.com`,
        username: `gorakh${Math.floor(1000000 + Math.random() * 9000000)}`,
        password: 'Password@123',
        address: `Sample Address Data ${uniqueId}`
    };

    await userRegPage.fillUserForm(userDetails);
    
    // Step 5: Submit form
    await userRegPage.clickSubmit();
    
    // Step 6: Verify Success
    await userRegPage.verifySuccess();

    await page.waitForTimeout(2000);
});
