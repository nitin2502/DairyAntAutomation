import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

test('inspect party type options', async ({ page }) => {
    test.setTimeout(180000);
    const loginPage = new LoginPage(page);

    await page.goto('/home');
    if (page.url().includes('login')) {
        await loginPage.goto();
        await loginPage.login('SuperAdmin', 'DairyERP@2026@$#');
    }

    await page.goto('/account-finance/transactions/account-management');
    
    // Click Add Account Entry
    const addBtn = page.locator('button').filter({ hasText: 'Add Account Entry' });
    await addBtn.waitFor({ state: 'visible' });
    await addBtn.click();
    
    await page.waitForTimeout(2000);

    // Find and click the Party Type dropdown
    const partyTypeSelect = page.locator('mat-form-field').filter({ hasText: /Select Party Type/i }).locator('mat-select').first();
    await partyTypeSelect.click();
    await page.waitForTimeout(1000);

    // Log the options in the cdk overlay panel
    const options = await page.evaluate(() => {
        const optionEls = document.querySelectorAll('mat-option, .mdc-list-item, .ng-option');
        return Array.from(optionEls).map(el => el.textContent?.trim() || '');
    });

    console.log('PARTY_TYPE_OPTIONS_BEGIN');
    console.log(JSON.stringify(options, null, 2));
    console.log('PARTY_TYPE_OPTIONS_END');
});
