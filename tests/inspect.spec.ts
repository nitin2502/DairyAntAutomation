import { test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';

test('inspect unit registration page for formcontrolnames', async ({ page }) => {
    test.setTimeout(180000);
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await page.goto('/home');
    if (page.url().includes('login')) {
        await loginPage.goto();
        await loginPage.login('SuperAdmin', 'SuperAdmin@1234');
    }

    await dashboardPage.clickProcurementModule();
    await dashboardPage.clickMasterModule();
    await dashboardPage.clickUnitRegister();
    
    // Wait for the page and click Add Unit
    const addBtn = page.getByRole('button', { name: /Add Unit/i });
    await addBtn.waitFor({ state: 'visible' });
    await addBtn.click();
    
    await page.waitForTimeout(3000);
    
    // List all inputs/selects with formcontrolname
    const elements = await page.evaluate(() => {
        const results: any[] = [];
        document.querySelectorAll('input, mat-select, textarea').forEach(el => {
            results.push({
                tag: el.tagName,
                formcontrolname: el.getAttribute('formcontrolname'),
                placeholder: el.getAttribute('placeholder'),
                label: (el.closest('mat-form-field')?.querySelector('mat-label')?.textContent || '').trim()
            });
        });
        return results;
    });
    
    console.log('FORM_CONTROL_NAMES_BEGIN');
    console.log(JSON.stringify(elements, null, 2));
    console.log('FORM_CONTROL_NAMES_END');
});
