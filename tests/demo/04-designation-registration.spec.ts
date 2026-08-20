import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { DesignationMasterPage } from '../../pages/DesignationMasterPage';

test('Test Case: Register Designation Master (Post Organization Creation)', async ({ page }) => {
    test.setTimeout(120000);

    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    const designationPage = new DesignationMasterPage(page);

    // Step 1: Navigate to the application and ensure we are logged in
    await page.goto('/home');
    await page.waitForLoadState('networkidle');

    // Fallback: If global auth failed and we are redirected to login, perform login manually
    if (page.url().includes('login')) {
        console.log('Global auth state not recognized. Falling back to manual login.');
        await loginPage.goto();
        await loginPage.login('SuperAdmin', 'SuperAdmin@1234');
        await page.waitForURL(/.*dashboard/);
    }

    // Step 2: Navigate to Designation Register Master section
    await dashboardPage.clickGeneralModule();
    await dashboardPage.clickMasterModule();
    await dashboardPage.clickDesignationMaster();
    
    await designationPage.waitForPageLoad();

    // Step 3: Click on the “Add Designation” button
    await designationPage.clickAddDesignation();

    // Step 4: From the Organization dropdown, select the most recently created organization
    await designationPage.selectMostRecentOrganization();

    // Step 4.1: From the Department dropdown, select the most recently created department
    await designationPage.selectMostRecentDepartment();

    // Step 5: Enter a valid Designation Name
    const uniqueId = Math.floor(1000 + Math.random() * 9000);
    const designationName = `Senior Assistant Manager ${uniqueId}`;
    await designationPage.enterDesignationName(designationName);

    // Step 6: Click on Save / Submit button
    await designationPage.clickSave();

    // Step 7: Verify success message
    await designationPage.verifySuccess();

    // Brief wait to see result
    await page.waitForTimeout(2000);
});
