import { Page, Locator, expect } from '@playwright/test';

export interface UnitDetails {
    orgName: string;
    unitName: string;
    parentUnit?: string;
    mccCode: string;
    category: string;
    unitType?: 'Branch';
    regDate?: string;
    fssaiNo?: string;
    fssaiStart?: string;
    fssaiExpiry?: string;
    state?: string;
    district?: string;
    taluka?: string;
    village?: string;
    address?: string;
    location?: string;
    contactPerson: string;
    mobile?: string;
    email?: string;
}

export class UnitRegistrationPage {
    readonly page: Page;
    readonly addUnitButton: Locator;

    // Locators
    readonly orgDropdown: Locator;
    readonly unitNameInput: Locator;
    readonly parentUnitDropdown: Locator;
    readonly mccCodeInput: Locator;
    readonly categoryDropdown: Locator;
    readonly unitTypeBranchRadio: Locator;
    readonly unitTypeCommissionRadio: Locator;
    readonly registrationDateInput: Locator;

    readonly stateDropdown: Locator;
    readonly districtDropdown: Locator;
    readonly talukaDropdown: Locator;
    readonly villageDropdown: Locator;
    readonly addressInput: Locator;
    readonly locationInput: Locator;

    readonly contactPersonInput: Locator;
    readonly mobileInput: Locator;
    readonly emailInput: Locator;

    readonly fssaiNoInput: Locator;
    readonly fssaiStartDateInput: Locator;
    readonly fssaiExpiryDateInput: Locator;

    readonly submitButton: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;
        this.addUnitButton = page.getByRole('button', { name: /Add Unit/i });

        const matFormField = (label: string | RegExp) => page.locator('mat-form-field').filter({ hasText: label });

        this.orgDropdown = matFormField(/Select Organization Name/i).locator('mat-select').first();
        this.unitNameInput = matFormField(/Enter Unit Name/i).locator('input').first();
        this.parentUnitDropdown = matFormField(/Select Parent Unit/i).locator('mat-select').first();
        this.mccCodeInput = matFormField(/MCC Code/i).locator('input').first();
        this.categoryDropdown = matFormField(/Unit Category/i).locator('mat-select').first();

        this.unitTypeBranchRadio = page.getByLabel(/Branch Unit/i).first();
        this.unitTypeCommissionRadio = page.getByLabel(/Commision Basis/i).first();
        this.registrationDateInput = matFormField(/Date of Registration/i).locator('input').first();

        this.stateDropdown = matFormField(/Select State/i).locator('mat-select').first();
        this.districtDropdown = matFormField(/Select District/i).locator('mat-select').first();
        this.talukaDropdown = matFormField(/Select Taluka/i).locator('mat-select').first();
        this.villageDropdown = matFormField(/Search Town\/Village/i).locator('mat-select').first();

        this.addressInput = matFormField(/Address Details/i).locator('textarea').first();
        this.locationInput = matFormField(/Unit Location/i).locator('input').first();

        this.contactPersonInput = matFormField(/Contact Person Name/i).locator('input').first();
        this.mobileInput = matFormField(/Mobile No\./i).locator('input').first();
        this.emailInput = matFormField(/Email ID/i).locator('input').first();

        this.fssaiNoInput = matFormField(/FSSAI License No/i).locator('input').first();
        this.fssaiStartDateInput = matFormField(/FSSAI Lic Start/i).locator('input').first();
        this.fssaiExpiryDateInput = matFormField(/FSSAI Lic Expiry/i).locator('input').first();

        // Buttons - screenshot shows "Update"
        this.submitButton = page.getByRole('button', { name: /Update|Submit|Save/i });
        this.successMessage = page.locator('.mat-mdc-snack-bar-container, .toast-message, snack-bar-container').last();
    }

    async waitForPageLoad() {
        await this.page.waitForLoadState('networkidle');
        await this.addUnitButton.waitFor({ state: 'visible', timeout: 15000 });
    }

    async clickAddUnit() {
        await this.addUnitButton.click();
        await this.unitNameInput.waitFor({ state: 'visible', timeout: 15000 });
        await this.page.waitForTimeout(1000);
    }

    private async selectMatDropdown(dropdown: Locator, optionText: string | '__first__') {
        console.log(`Selecting dropdown: ${optionText}`);
        await dropdown.scrollIntoViewIfNeeded();
        await dropdown.waitFor({ state: 'visible', timeout: 10000 });

        // Attempt focus and click
        await dropdown.focus();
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
                // Check if the first option is a placeholder like "Select..."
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
            targetOption = this.page.locator(optionSelector).filter({ hasText: new RegExp(optionText, 'i') }).first();
        }

        await targetOption.scrollIntoViewIfNeeded();
        await targetOption.click({ force: true }).catch(() => targetOption.dispatchEvent('click'));

        await this.page.waitForTimeout(1000);
        await this.page.waitForLoadState('networkidle');
    }

    async fillUnitForm(details: UnitDetails) {
        console.log('Automating unit form with improved role-based locators...');

        // Pick Organization
        await this.selectMatDropdown(this.orgDropdown, details.orgName);
        await this.page.waitForTimeout(2000); // Give time for Parent Unit to populate based on Org selection

        // Select Parent Unit if provided
        if (details.parentUnit) {
            await this.selectMatDropdown(this.parentUnitDropdown, details.parentUnit);
            await this.page.waitForTimeout(1000);
        }

        // Select Category
        await this.selectMatDropdown(this.categoryDropdown, details.category);

        // Name and Code
        await this.unitNameInput.scrollIntoViewIfNeeded();
        await this.unitNameInput.fill(details.unitName);
        await this.mccCodeInput.fill(details.mccCode);


        if (details.regDate) {
            await this.fillDatePicker(this.registrationDateInput, details.regDate, 'Date of Registration');
        }

        // Geographics - Dependent dropdowns need careful handling
        await this.selectMatDropdown(this.stateDropdown, details.state || 'Maharashtra');
        await this.selectMatDropdown(this.districtDropdown, details.district || '__first__');
        await this.selectMatDropdown(this.talukaDropdown, details.taluka || '__first__');
        await this.selectMatDropdown(this.villageDropdown, details.village || '__first__');

        // Remaining text fields with robust filling pattern
        if (details.address) {
            await this.addressInput.scrollIntoViewIfNeeded();
            await this.addressInput.click({ force: true });
            await this.addressInput.focus();
            await this.page.keyboard.press('Control+A');
            await this.page.keyboard.press('Backspace');
            await this.addressInput.fill(details.address);
            await this.addressInput.press('Tab');
            await this.page.waitForTimeout(500);
        }

        if (details.location) {
            await this.locationInput.fill(details.location);
            await this.locationInput.press('Tab');
        }

        await this.contactPersonInput.fill(details.contactPerson);
        await this.contactPersonInput.press('Tab');

        await this.mobileInput.fill(details.mobile || '');
        await this.mobileInput.press('Tab');

        await this.emailInput.fill(details.email || '');
        await this.emailInput.press('Tab');

        // Other fields (FSSAI)
        if (details.fssaiNo) await this.fssaiNoInput.fill(details.fssaiNo);
        if (details.fssaiStart) {
            await this.fillDatePicker(this.fssaiStartDateInput, details.fssaiStart, 'FSSAI Lic Start');
        }
        if (details.fssaiExpiry) {
            await this.fillDatePicker(this.fssaiExpiryDateInput, details.fssaiExpiry, 'FSSAI Lic Expiry');
        }

        await this.page.waitForTimeout(1000);
        console.log('Form filling step complete.');
    }

    private async fillDatePicker(input: Locator, dateStr: string, fieldLabel: string) {
        console.log(`Filling date for: ${fieldLabel} -> ${dateStr}`);

        // Parse dd/mm/yyyy
        const parts = dateStr.split('/');
        const targetDay   = parseInt(parts[0], 10);
        const targetMonth = parseInt(parts[1], 10) - 1; // 0-indexed
        const targetYear  = parseInt(parts[2], 10);
        const targetDate  = new Date(targetYear, targetMonth, targetDay);

        const matFormField = this.page.locator('mat-form-field').filter({ hasText: fieldLabel });
        const calendarIcon = matFormField.locator('mat-datepicker-toggle button');

        if (await calendarIcon.isVisible()) {
            await calendarIcon.click({ force: true });
            await this.page.waitForTimeout(800);

            // Click today cell for today's date
            const today = new Date();
            const isToday = targetDate.toDateString() === today.toDateString();

            if (isToday) {
                const todayCell = this.page.locator('.mat-calendar-body-today');
                if (await todayCell.isVisible({ timeout: 4000 }).catch(() => false)) {
                    await todayCell.click({ force: true });
                    await this.page.waitForTimeout(500);
                    console.log(`Clicked today cell for: ${fieldLabel}`);
                    return;
                }
            } else {
                // Navigate forward/backward to the target month
                const todayAtCalendarOpen = new Date();
                let monthDiff = (targetYear - todayAtCalendarOpen.getFullYear()) * 12 
                              + (targetMonth - todayAtCalendarOpen.getMonth());

                console.log(`Navigating calendar ${monthDiff} month(s) for: ${fieldLabel}`);
                const nextBtn = this.page.locator('.mat-calendar-next-button');
                const prevBtn = this.page.locator('.mat-calendar-previous-button');

                for (let i = 0; i < Math.abs(monthDiff); i++) {
                    if (monthDiff > 0) {
                        await nextBtn.click({ force: true });
                    } else {
                        await prevBtn.click({ force: true });
                    }
                    await this.page.waitForTimeout(300);
                }

                // Click the correct day cell — try multiple selector strategies
                // Strategy 1: .mat-calendar-body-cell-content with exact text
                let dayCell = this.page.locator('.mat-calendar-body-cell-content')
                    .filter({ hasText: new RegExp(`^\\s*${targetDay}\\s*$`) }).first();

                // Strategy 2: td with aria-label containing the target day
                if (!await dayCell.isVisible({ timeout: 1000 }).catch(() => false)) {
                    dayCell = this.page.locator(`td[role="gridcell"] .mat-calendar-body-cell-content`)
                        .filter({ hasText: new RegExp(`^\\s*${targetDay}\\s*$`) }).first();
                }

                if (await dayCell.isVisible({ timeout: 3000 }).catch(() => false)) {
                    await dayCell.click({ force: true });
                    await this.page.waitForTimeout(500);
                    console.log(`Selected day ${targetDay} in calendar for: ${fieldLabel}`);
                    return;
                }
                console.log(`Day cell not found for day ${targetDay}, falling back to manual fill`);
            }

            // Close calendar if selection failed
            await this.page.keyboard.press('Escape');
            await this.page.waitForTimeout(500);
        }

        // Fallback: type directly into input
        console.log(`Fallback: typing date directly for: ${fieldLabel}`);
        await input.scrollIntoViewIfNeeded();
        await input.focus();
        await this.page.keyboard.press('Control+A');
        await this.page.keyboard.press('Backspace');
        await input.fill(dateStr);
        await this.page.waitForTimeout(300);
        await input.press('Tab');
        await this.page.waitForTimeout(500);
    }

    async clickSubmit() {
        await this.submitButton.click();
        await this.page.waitForLoadState('networkidle');
    }

    async verifySuccess() {
        try {
            await this.successMessage.waitFor({ state: 'visible', timeout: 20000 });
            const resp = await this.successMessage.innerText();
            console.log('Result:', resp);
            expect(resp.toLowerCase()).toMatch(/(success|saved|created)/);
        } catch (e) {
            const error = await this.successMessage.innerText().catch(() => 'No result toast visible');
            throw new Error(`Registration failure: ${error}`);
        }
    }
}
