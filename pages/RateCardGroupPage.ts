import { Page, Locator, expect } from '@playwright/test';

export interface RateCardGroupDetails {
    orgName: string;
    groupType: string;
    rateCardGroupName: string;
}

export class RateCardGroupPage {
    readonly page: Page;
    readonly addRateCardGroupButton: Locator;

    // Form Locators
    readonly orgDropdown: Locator;
    readonly groupTypeDropdown: Locator;
    readonly rateCardGroupNameInput: Locator;
    readonly submitButton: Locator;
    readonly cancelButton: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        // Find Add button - usually has text "Add Rate Card Group" or plus icon
        this.addRateCardGroupButton = page.locator('button:visible, a:visible').filter({ hasText: /^Add Rate Card Group$|^Add$/i }).first();

        const matFormField = (label: string | RegExp) => page.locator('mat-form-field').filter({ hasText: label });

        this.orgDropdown = matFormField(/Select Organization Name/i).locator('mat-select').last();
        this.groupTypeDropdown = matFormField(/Select Group Type/i).locator('mat-select').last();
        this.rateCardGroupNameInput = page.locator('input[formcontrolname="groupName"]');;

        this.submitButton = page.getByRole('button', { name: /Submit/i });
        this.cancelButton = page.getByRole('button', { name: /Cancel/i });
        this.successMessage = page.locator('.mat-mdc-snack-bar-container, .toast-message, snack-bar-container').last();
    }

    async waitForPageLoad() {
        await this.page.waitForLoadState('networkidle');
        // Wait for the title or a key element to be visible
        await this.page.locator('h6, .breadcrumb-item').filter({ hasText: /Rate Card Group/i }).first().waitFor({ state: 'visible', timeout: 15000 });
    }

    async clickAddRateCardGroup() {
        // Fallback if the specific "Add Rate Card Group" text isn't matching perfectly
        const addButton = this.page.locator('button:visible, a:visible').filter({ hasText: /Add/i }).last();
        await addButton.click();
        await this.rateCardGroupNameInput.waitFor({ state: 'visible', timeout: 15000 });
    }

    private async selectMatDropdown(dropdown: Locator, optionText: string | '__first__') {
        console.log(`Selecting dropdown: ${optionText}`);
        await dropdown.scrollIntoViewIfNeeded();
        await dropdown.waitFor({ state: 'visible', timeout: 10000 });

        await dropdown.click({ force: true });

        const optionSelector = 'mat-option, mat-mdc-option, [role="option"]';
        try {
            await this.page.locator(optionSelector).first().waitFor({ state: 'visible', timeout: 5000 });
        } catch (e) {
            console.log('Standard click failed, using dispatchEvent...');
            await dropdown.dispatchEvent('click');
            await this.page.locator(optionSelector).first().waitFor({ state: 'visible', timeout: 10000 });
        }

        await this.page.waitForTimeout(1000);

        let targetOption: Locator;
        if (optionText === '__first__') {
            const allOptions = this.page.locator(optionSelector);
            const count = await allOptions.count();

            if (count > 0) {
                const firstText = await allOptions.first().innerText();
                if (count > 1 && (firstText.toLowerCase().includes('select') || firstText.trim() === '')) {
                    targetOption = allOptions.nth(1);
                    console.log(`Skipping placeholder, picked: ${await targetOption.innerText()}`);
                } else {
                    targetOption = allOptions.first();
                }
            } else {
                throw new Error('No options found in dropdown overlay');
            }
        } else {
            targetOption = this.page.locator(optionSelector).filter({ hasText: new RegExp(`^\\s*${optionText}\\s*$`, 'i') }).first();
        }

        await targetOption.scrollIntoViewIfNeeded();
        await targetOption.click({ force: true }).catch(() => targetOption.dispatchEvent('click'));

        await this.page.waitForTimeout(1000);
    }

    async fillRateCardGroupForm(details: RateCardGroupDetails) {
        console.log('Filling Rate Card Group form...');

        if (details.orgName) {
            await this.selectMatDropdown(this.orgDropdown, details.orgName);
        }

        if (details.groupType) {
            await this.selectMatDropdown(this.groupTypeDropdown, details.groupType);
        }

        if (details.rateCardGroupName) {
            await this.rateCardGroupNameInput.fill(details.rateCardGroupName);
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
            expect(resp.toLowerCase()).toMatch(/(success|saved|created|updated)/);
        } catch (e) {
            const error = await this.successMessage.innerText().catch(() => 'No result toast visible');
            throw new Error(`Rate Card Group creation failure: ${error}`);
        }
    }
}
