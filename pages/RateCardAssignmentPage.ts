import { Page, Locator, expect } from '@playwright/test';

export interface RateCardAssignmentDetails {
    orgName?: string;
    milkType?: string;
    shiftType?: string;
    groupType?: string;
    applicableDate?: string;
    rateCardName?: string;
    rateCardGroupName?: string;
    unitNamesToSelect?: string[];
}

export class RateCardAssignmentPage {
    readonly page: Page;
    readonly addAssignmentButton: Locator;

    // Form Locators
    readonly orgDropdown: Locator;
    readonly milkTypeDropdown: Locator;
    readonly shiftTypeDropdown: Locator;
    readonly groupTypeDropdown: Locator;
    readonly applicableDateInput: Locator;
    readonly rateCardNameDropdown: Locator;
    readonly rateCardGroupDropdown: Locator;

    readonly submitButton: Locator;
    readonly cancelButton: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        // The button might say 'Add Rate Card' or 'Assign Rate Card'. We look for a visible button containing 'Add' or 'Assign'.
        this.addAssignmentButton = page.locator('button:visible, a:visible').filter({ hasText: /Add|Assign/i }).last();

        const matFormField = (label: string | RegExp) => page.locator('mat-form-field').filter({ hasText: label });

        this.orgDropdown = matFormField(/Select Organization Name/i).locator('mat-select').last();
        this.milkTypeDropdown = matFormField(/Select Milk Type/i).locator('mat-select').last();
        this.shiftTypeDropdown = matFormField(/Select Shift Type/i).locator('mat-select').last();
        this.groupTypeDropdown = matFormField(/Select Group Type/i).locator('mat-select').last();
        this.applicableDateInput = matFormField(/Applicable Date/i).locator('input').last();
        this.rateCardNameDropdown = matFormField(/Select Rate Card Name/i).locator('mat-select').last();
        this.rateCardGroupDropdown = matFormField(/Select Rate Card Group Name/i).locator('mat-select').last();

        this.submitButton = page.getByRole('button', { name: /Submit/i });
        this.cancelButton = page.getByRole('button', { name: /Cancel/i });
        this.successMessage = page.locator('.mat-mdc-snack-bar-container, .toast-message, snack-bar-container').last();
    }

    async waitForPageLoad() {
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForTimeout(2000);
        await this.addAssignmentButton.waitFor({ state: 'visible', timeout: 15000 }).catch(() => console.log('Add button not visible initially'));
    }

    async clickAddAssignment() {
        // Fetch the button freshly
        const addButton = this.page.locator('button:visible, a:visible').filter({ hasText: /Add|Assign/i }).last();
        await addButton.click({ force: true });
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

    async fillAssignmentForm(details: RateCardAssignmentDetails) {
        console.log('Filling Rate Card Assignment form...');

        if (details.orgName) {
            await this.selectMatDropdown(this.orgDropdown, details.orgName);
        }

        if (details.milkType) {
            await this.selectMatDropdown(this.milkTypeDropdown, details.milkType);
        }

        if (details.shiftType) {
            await this.selectMatDropdown(this.shiftTypeDropdown, details.shiftType);
        }

        if (details.groupType) {
            await this.selectMatDropdown(this.groupTypeDropdown, details.groupType);
        }

        if (details.applicableDate) {
            await this.applicableDateInput.fill(details.applicableDate);
        }

        if (details.rateCardName) {
            await this.selectMatDropdown(this.rateCardNameDropdown, details.rateCardName);
        }

        if (details.rateCardGroupName) {
            await this.selectMatDropdown(this.rateCardGroupDropdown, details.rateCardGroupName);
        }

        if (details.unitNamesToSelect && details.unitNamesToSelect.length > 0) {
            for (const unitName of details.unitNamesToSelect) {
                console.log(`Selecting unit: ${unitName}`);
                // Find the row that contains the unit name
                const row = this.page.locator('tr').filter({ hasText: new RegExp(unitName, 'i') }).first();
                const checkbox = row.locator('input[type="checkbox"], mat-checkbox').first();
                await row.scrollIntoViewIfNeeded();
                
                // If it's a mat-checkbox, we might need to click the label or the parent
                const isMatCheckbox = await checkbox.evaluate(el => el.tagName.toLowerCase() === 'mat-checkbox').catch(() => false);
                if (isMatCheckbox) {
                    await checkbox.click({ force: true });
                } else {
                     await checkbox.check({ force: true }).catch(() => row.locator('td').last().click());
                }
                await this.page.waitForTimeout(200);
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
            expect(resp.toLowerCase()).toMatch(/(success|saved|created|updated|assigned)/);
        } catch (e) {
            const error = await this.successMessage.innerText().catch(() => 'No result toast visible');
            throw new Error(`Rate Card Assignment failure: ${error}`);
        }
    }
}
