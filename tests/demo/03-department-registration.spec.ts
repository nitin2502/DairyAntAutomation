import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { DepartmentMasterPage } from '../../pages/DepartmentMasterPage';

test('Test Case: Register Department Master (Post Organization Creation)', async ({ page }) => {
    test.setTimeout(120000);

    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    const departmentPage = new DepartmentMasterPage(page);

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

    // Step 2: Navigate to Department Register Master section
    await dashboardPage.clickGeneralModule();
    await dashboardPage.clickMasterModule();
    await dashboardPage.clickDepartmentMaster();
    
    await departmentPage.waitForPageLoad();

    // Step 3: Click on the “Add Department” button
    await departmentPage.clickAddDepartment();

    // Step 4: From the Organization dropdown, select the most recently created organization
    // We'll select the last item in the dropdown as it represents the latest creation usually
    await departmentPage.selectMostRecentOrganization();

    // Step 5: Enter a valid Department Name
    const uniqueId = Math.floor(1000 + Math.random() * 9000);
    const deptName = `Operations QA ${uniqueId}`;
    await departmentPage.enterDepartmentName(deptName);

    // Step 6: Click on Save / Submit button
    await departmentPage.clickSave();

    // Step 7: Verify success message and linking
    await departmentPage.verifySuccess();

    // Step 8: Additional verification - wait for list to refresh or check if deptName is visible
    await page.waitForTimeout(2000);
    // (Optional) expect(page.locator('table')).toContainText(deptName);
});
