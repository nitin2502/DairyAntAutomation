import { Page, Locator, expect } from '@playwright/test';

export interface OverrateCardGroupDetails {
    orgName?: string;
    groupType?: string;
    groupName?: string;
}

export class OverrateCardGroupPage {
    readonly page: Page;
    readonly addButton: Locator;

    // Form Locators
    readonly orgDropdown: Locator;
    readonly groupTypeDropdown: Locator;
    readonly groupNameInput: Locator;

    readonly submitButton: Locator;
    readonly cancelButton: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        this.addButton = page.locator('button:visible, a:visible').filter({ hasText: /Create Overrate Group/i }).last();

        const matFormField = (label: string | RegExp) => page.locator('mat-form-field').filter({ hasText: label });

        this.orgDropdown = matFormField(/Select Organization Name/i).locator('mat-select').last();
        this.groupTypeDropdown = matFormField(/Select Group Type/i).locator('mat-select').last();
        this.groupNameInput = matFormField(/Overrate Card Group Name/i).locator('input').last();

        this.submitButton = page.getByRole('button', { name: /Submit/i });
        this.cancelButton = page.getByRole('button', { name: /Cancel/i });
        this.successMessage = page.locator('.mat-mdc-snack-bar-container, .toast-message, snack-bar-container').last();
    }

    async waitForPageLoad() {
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForTimeout(2000);
        await this.addButton.waitFor({ state: 'visible', timeout: 15000 }).catch(() => console.log('Add button not visible initially'));
    }

    async clickAdd() {
        const btn = this.page.locator('button:visible, a:visible').filter({ hasText: /Create Overrate Group/i }).last();
        if (await btn.isVisible().catch(() => false)) {
             await btn.click({ force: true });
        }
        await this.orgDropdown.waitFor({ state: 'visible', timeout: 15000 });
    }

    private async selectMatDropdown(dropdown: Locator, optionText: string) {
        console.log(`Selecting dropdown option: ${optionText}`);
        await dropdown.scrollIntoViewIfNeeded();
        await dropdown.waitFor({ state: 'visible', timeout: 10000 });
        await dropdown.click({ force: true });

        const optionSelector = 'mat-option, mat-mdc-option, [role="option"]';
        await this.page.locator(optionSelector).first().waitFor({ state: 'visible', timeout: 5000 }).catch(async () => {
             console.log('Standard click failed, using dispatchEvent...');
             await dropdown.dispatchEvent('click');
             await this.page.locator(optionSelector).first().waitFor({ state: 'visible', timeout: 5000 });
        });

        await this.page.waitForTimeout(500);

        let targetOption: Locator;
        if (optionText.startsWith('__') && optionText.endsWith('__')) {
            const allOptions = this.page.locator(optionSelector);
            const count = await allOptions.count();

            if (count > 0) {
                const firstText = await allOptions.first().innerText();
                const offset = (firstText.toLowerCase().includes('select') || firstText.trim() === '') ? 1 : 0;
                
                let targetIndex = offset;
                if (optionText.toLowerCase() === '__second__') targetIndex = offset + 1;
                else if (optionText.toLowerCase() === '__third__') targetIndex = offset + 2;
                
                if (targetIndex >= count) {
                    targetIndex = count - 1;
                    console.log(`Warning: Not enough options for ${optionText}, picking last option.`);
                }
                
                targetOption = allOptions.nth(targetIndex);
                console.log(`Picked option for ${optionText}: ${await targetOption.innerText()}`);
            } else {
                throw new Error('No options found in dropdown overlay');
            }
        } else {
            targetOption = this.page.locator(optionSelector).filter({ hasText: new RegExp(`^\\s*${optionText}\\s*$`, 'i') }).first();
        }

        await targetOption.scrollIntoViewIfNeeded();
        await targetOption.click({ force: true }).catch(() => targetOption.dispatchEvent('click'));
        await this.page.waitForTimeout(500);
    }

    async fillForm(details: OverrateCardGroupDetails) {
        console.log('Filling Overrate Card Group form...');

        if (details.orgName) {
            await this.selectMatDropdown(this.orgDropdown, details.orgName);
        }

        if (details.groupType) {
            await this.selectMatDropdown(this.groupTypeDropdown, details.groupType);
        }

        if (details.groupName) {
            await this.groupNameInput.fill(details.groupName);
        }

        console.log('Form filling complete.');
    }

    async clickSubmit() {
        await this.submitButton.click();
        await this.page.waitForLoadState('networkidle');
    }

    async verifySuccess() {
        try {
            await this.successMessage.waitFor({ state: 'visible', timeout: 15000 });
            const resp = await this.successMessage.innerText();
            console.log('Result:', resp);
            expect(resp.toLowerCase()).toMatch(/(success|saved|created|updated|added)/);
        } catch (e) {
            const error = await this.successMessage.innerText().catch(() => 'No result toast visible');
            throw new Error(`Overrate Card Group failure: ${error}`);
        }
    }
}
