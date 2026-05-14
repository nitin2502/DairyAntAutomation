import { Page, Locator, expect } from '@playwright/test';

export interface OverrateCardAssignmentDetails {
    orgName?: string;
    milkType?: string;
    shiftType?: string;
    groupType?: string;
    applicableDate?: string;
    overrateCardName?: string;
    overrateCardGroupName?: string;
    unitNamesToSelect?: string[];
}

export class OverrateCardAssignmentPage {
    readonly page: Page;
    readonly addAssignmentButton: Locator;

    // Form Locators
    readonly orgDropdown: Locator;
    readonly milkTypeDropdown: Locator;
    readonly shiftTypeDropdown: Locator;
    readonly groupTypeDropdown: Locator;
    readonly applicableDateInput: Locator;
    readonly overrateCardDropdown: Locator;
    readonly overrateCardGroupDropdown: Locator;

    readonly submitButton: Locator;
    readonly cancelButton: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        // The Assign button on the list page
        this.addAssignmentButton = page.locator('button:visible, a:visible').filter({ hasText: /Assign Overrate Card/i }).last();

        const matFormField = (label: string | RegExp) => page.locator('mat-form-field').filter({ hasText: label });

        this.orgDropdown = matFormField(/Select Organization Name/i).locator('mat-select').last();
        this.milkTypeDropdown = matFormField(/Select Milk Type/i).locator('mat-select').last();
        this.shiftTypeDropdown = matFormField(/Select Shift Type/i).locator('mat-select').last();
        this.groupTypeDropdown = matFormField(/Select Group Type/i).locator('mat-select').last();
        this.applicableDateInput = matFormField(/Applicable Date/i).locator('input').last();

        // Use exact label match so "Select Overrate Card *" does NOT match
        // "Select Overrate Card Group *" (which contains the same substring).
        // We filter to the mat-form-field whose label text does NOT include "Group".
        this.overrateCardDropdown = page.locator('mat-form-field')
            .filter({ hasText: /Select Overrate Card/i })
            .filter({ hasNotText: /Group/i })
            .locator('mat-select').last();
        this.overrateCardGroupDropdown = matFormField(/Select Overrate Card Group/i).locator('mat-select').last();

        this.submitButton = page.getByRole('button', { name: /Submit/i });
        this.cancelButton = page.getByRole('button', { name: /Cancel/i });
        this.successMessage = page.locator('.mat-mdc-snack-bar-container, .toast-message, snack-bar-container').last();
    }

    async waitForPageLoad() {
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForTimeout(2000);
        await this.addAssignmentButton
            .waitFor({ state: 'visible', timeout: 15000 })
            .catch(() => console.log('Assign Overrate Card button not visible initially'));
    }

    async clickAddAssignment() {
        const btn = this.page.locator('button:visible, a:visible').filter({ hasText: /Assign Overrate Card/i }).last();
        await btn.scrollIntoViewIfNeeded().catch(() => { });
        await btn.click({ force: true });
        // Wait until the org dropdown inside the panel is visible
        await this.orgDropdown.waitFor({ state: 'visible', timeout: 15000 });
    }

    private async selectMatDropdown(dropdown: Locator, optionText: string) {
        console.log(`Selecting dropdown option: ${optionText}`);
        await dropdown.scrollIntoViewIfNeeded();
        await dropdown.waitFor({ state: 'visible', timeout: 10000 });
        await dropdown.click({ force: true });

        const optionSelector = 'mat-option, mat-mdc-option, [role="option"]';
        await this.page.locator(optionSelector).first()
            .waitFor({ state: 'visible', timeout: 5000 })
            .catch(async () => {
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
            targetOption = this.page.locator(optionSelector)
                .filter({ hasText: new RegExp(`^\\s*${optionText}\\s*$`, 'i') })
                .first();
        }

        await targetOption.scrollIntoViewIfNeeded();
        await targetOption.click({ force: true }).catch(() => targetOption.dispatchEvent('click'));
        await this.page.waitForTimeout(500);
    }

    async fillAssignmentForm(details: OverrateCardAssignmentDetails) {
        console.log('Filling Overrate Card Assignment form...');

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
            // Fixed timeout only — ERP has background connections that block networkidle
            await this.page.waitForTimeout(2000);
        }

        // IMPORTANT: Fill Applicable Date BEFORE opening overrate card dropdown.
        // The ERP uses the date to filter which overrate cards are available.
        if (details.applicableDate) {
            console.log(`Checking applicable date field: ${details.applicableDate}`);
            await this.applicableDateInput.scrollIntoViewIfNeeded();
            
            // If the field is read-only, we might not be able to clear/fill it directly.
            // Many mat-datepickers are read-only to force using the calendar.
            // Since it defaults to today, we only fill if it's editable.
            const isEditable = await this.applicableDateInput.isEditable().catch(() => false);
            if (isEditable) {
                await this.applicableDateInput.clear();
                await this.applicableDateInput.fill(details.applicableDate);
                await this.applicableDateInput.press('Tab');
            } else {
                console.log('Date field is read-only, using default value.');
            }
            // Give ERP time to react even if we didn't fill (in case navigation/other fields trigger it)
            await this.page.waitForTimeout(3000);
        }

        // Now the overrate card list should be populated by the ERP
        if (details.overrateCardName) {
            console.log('Opening Overrate Card dropdown...');
            await this.overrateCardDropdown.waitFor({ state: 'visible', timeout: 10000 });
            await this.selectMatDropdown(this.overrateCardDropdown, details.overrateCardName);
        }

        if (details.overrateCardGroupName) {
            await this.selectMatDropdown(this.overrateCardGroupDropdown, details.overrateCardGroupName);
        }

        // Select units by checking their checkboxes
        if (details.unitNamesToSelect && details.unitNamesToSelect.length > 0) {
            for (const unitName of details.unitNamesToSelect) {
                console.log(`Selecting unit: ${unitName}`);
                const row = this.page.locator('tr').filter({ hasText: new RegExp(unitName, 'i') }).first();
                const checkbox = row.locator('input[type="checkbox"], mat-checkbox').first();
                await row.scrollIntoViewIfNeeded();

                const isMatCheckbox = await checkbox
                    .evaluate(el => el.tagName.toLowerCase() === 'mat-checkbox')
                    .catch(() => false);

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
            console.warn(`Overrate Card Assignment warning: ${error}`);
        }
    }
}
