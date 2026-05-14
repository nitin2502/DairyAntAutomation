import { Page, Locator, expect } from '@playwright/test';

export interface FatRange {
    from: string;
    to: string;
    rate: string;
}

export interface FatOverrateCardDetails {
    orgName?: string;
    milkType?: string;
    baseFat?: string;
    baseRate?: string;
    groupType?: string;
    rateCardName?: string;
    fatRanges?: FatRange[];
}

export class FatOverrateCardPage {
    readonly page: Page;
    readonly addButton: Locator;

    // Form Locators
    readonly orgDropdown: Locator;
    readonly milkTypeDropdown: Locator;
    readonly baseFatInput: Locator;
    readonly baseRateInput: Locator;
    readonly groupTypeDropdown: Locator;
    readonly rateCardNameInput: Locator;

    readonly submitButton: Locator;
    readonly cancelButton: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        this.addButton = page.locator('button:visible, a:visible').filter({ hasText: /Create Overrate Card/i }).last();

        const matFormField = (label: string | RegExp) => page.locator('mat-form-field').filter({ hasText: label });

        this.orgDropdown = matFormField(/Select Organization Name/i).locator('mat-select').last();
        this.milkTypeDropdown = matFormField(/Milk Type/i).locator('mat-select').last();
        this.baseFatInput = page.locator('mat-form-field').filter({ hasText: /Base FAT/i }).locator('input').last().or(page.getByPlaceholder(/Base FAT/i)).or(page.locator('input[formcontrolname="baseFat"]'));
        this.baseRateInput = page.locator('mat-form-field').filter({ hasText: /Base Rate/i }).locator('input').last().or(page.getByPlaceholder(/Base Rate/i)).or(page.locator('input[formcontrolname="baseRate"]'));
        this.groupTypeDropdown = matFormField(/Select Group Type/i).locator('mat-select').last();
        this.rateCardNameInput = matFormField(/Rate Card Name/i).locator('input').last();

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
        const btn = this.page.locator('button:visible, a:visible').filter({ hasText: /Create Overrate Card/i }).last();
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

    // Helper to interact with the input fields based on index if there are multiple similar fields
    async fillRangeField(labelOrIndex: string | RegExp | number, value: string) {
        let inputLocator: Locator;
        if (typeof labelOrIndex === 'number') {
             // We use nth to find inputs inside mat-form-fields that have the word 'From', 'To', or 'Rate' in this specific section
             // The fat range section seems to have these inputs. Let's just find all text inputs that look like range fields.
             // Usually, they are the last set of inputs added to the form.
             // We can target specific placeholders or forms if needed.
             // A safer way is to find inputs within the form section containing "FAT"
             const rangeFields = this.page.locator('mat-form-field').filter({ hasText: /From|To|Rate Rs/ }).locator('input');
             inputLocator = rangeFields.nth(labelOrIndex);
        } else {
             inputLocator = this.page.locator('mat-form-field').filter({ hasText: labelOrIndex }).locator('input').last();
        }

        await inputLocator.scrollIntoViewIfNeeded();
        await inputLocator.fill(value);
    }

    async fillForm(details: FatOverrateCardDetails) {
        console.log('Filling FAT Overrate Card form...');

        if (details.orgName) {
            await this.selectMatDropdown(this.orgDropdown, details.orgName);
        }

        if (details.milkType) {
            await this.selectMatDropdown(this.milkTypeDropdown, details.milkType);
        }

        if (details.baseFat) {
            await this.baseFatInput.fill(details.baseFat);
        }

        if (details.baseRate) {
            await this.baseRateInput.fill(details.baseRate);
        }

        if (details.groupType) {
            await this.selectMatDropdown(this.groupTypeDropdown, details.groupType);
        }

        // The rate card name is usually auto-generated and read-only.
        if (details.rateCardName) {
            if (await this.rateCardNameInput.isEditable().catch(() => false)) {
                 await this.rateCardNameInput.fill(details.rateCardName);
            }
        }

        if (details.fatRanges && details.fatRanges.length > 0) {
            for (let i = 0; i < details.fatRanges.length; i++) {
                const range = details.fatRanges[i];
                console.log(`Adding FAT Range: ${range.from} - ${range.to} @ ${range.rate}`);
                
                // Helper to fill range fields robustly
                const fillRangeField = async (label: string, value: string) => {
                    let field = this.page.locator('mat-form-field').filter({ hasText: new RegExp(label, 'i') }).locator('input').last();
                    if (!(await field.isVisible().catch(() => false))) {
                        field = this.page.locator(`input[placeholder*="${label}"]`).last();
                    }
                    if (!(await field.isVisible().catch(() => false))) {
                         field = this.page.getByLabel(new RegExp(label, 'i')).last();
                    }
                    if (await field.isVisible().catch(() => false)) {
                        await field.fill(value);
                    }
                };

                await fillRangeField('From', range.from);
                await fillRangeField('To', range.to);
                await fillRangeField('Rate Rs', range.rate);

                // Click Add button for the range (the plus icon)
                const addRangeBtn = this.page.locator('button').filter({ hasText: /^\s*(\+|ADD)\s*$/i }).last();
                await addRangeBtn.click({ force: true });
                await this.page.waitForTimeout(500);
            }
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
            throw new Error(`FAT Overrate Card failure: ${error}`);
        }
    }
}
