import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';

test('inspect farmer registration page for formcontrolnames', async ({ page }) => {
    test.setTimeout(120000);
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await page.goto('/home');
    if (page.url().includes('login')) {
        await loginPage.goto();
        await loginPage.login('SuperAdmin', 'SuperAdmin@1234');
    }

    await dashboardPage.clickProcurementModule();
    await dashboardPage.clickMasterModule();
    await dashboardPage.clickFarmerRegister();
    
    await page.waitForLoadState('networkidle');
    
    // Click "Add Farmer" to see the form
    const addFarmerButton = page.locator('button, a').filter({ hasText: /Add Farmer/i }).first();
    await addFarmerButton.click();
    await page.waitForTimeout(3000);

    const controls = await page.evaluate(() => {
        const results = [];
        const inputs = document.querySelectorAll('input, mat-select, textarea');
        inputs.forEach(input => {
            const formControlName = input.getAttribute('formcontrolname');
            const placeholder = input.getAttribute('placeholder');
            
            // Find label
            let label = '';
            const formField = input.closest('mat-form-field');
            if (formField) {
                const labelElement = formField.querySelector('mat-label');
                if (labelElement) label = labelElement.textContent.trim();
                else {
                    const placeholderElement = formField.querySelector('.mat-mdc-form-field-label-wrapper');
                    if (placeholderElement) label = placeholderElement.textContent.trim();
                }
            }
            
            results.push({
                tag: input.tagName,
                formcontrolname: formControlName,
                placeholder: placeholder,
                label: label
            });
        });
        return results;
    });

    console.log('FORM_CONTROL_NAMES_BEGIN');
    console.log(JSON.stringify(controls, null, 2));
    console.log('FORM_CONTROL_NAMES_END');
    
    await page.screenshot({ path: 'farmer-registration-inspect.png', fullPage: true });
});
