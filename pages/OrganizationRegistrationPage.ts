import { Page, Locator, expect } from '@playwright/test';

// Interface to type-check our registration data
export interface OrganizationDetails {
    orgName: string;
    orgType?: string;          // Dropdown
    landLine?: string;
    mobileNo?: string;
    emailId?: string;
    address?: string;
    contactPersonName?: string;
    contactPersonMob?: string;
    registrationDate?: string; // e.g. '27/03/2026'
    cinNo?: string;
    panNo?: string;
    gstNo?: string;
    country?: string;          // mat-select by label
    state?: string;
    district?: string;         // use '__first__' to auto-pick first option
    taluka?: string;           // use '__first__' to auto-pick first option
    village?: string;          // use '__first__' to auto-pick first option
    orgLatitude?: string;
    orgLongitude?: string;
    orgLocationName?: string;
}

export class OrganizationRegistrationPage {
    readonly page: Page;

    readonly addOrganizationButton: Locator;
    readonly orgNameInput: Locator;
    readonly landLineInput: Locator;
    readonly mobileInput: Locator;
    readonly emailInput: Locator;
    readonly addressInput: Locator;
    readonly contactPersonNameInput: Locator;
    readonly contactPersonMobInput: Locator;
    readonly registrationDateInput: Locator;
    readonly cinNoInput: Locator;
    readonly panNoInput: Locator;
    readonly gstNoInput: Locator;
    readonly orgLatitudeInput: Locator;
    readonly orgLongitudeInput: Locator;
    readonly orgLocationNameInput: Locator;
    readonly saveButton: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        // The Add Organization button (strictly visible)
        this.addOrganizationButton = page.locator('button:visible, a:visible, .btn:visible')
            .filter({ hasText: /Add Organization|Add New|Add/i }).last();

        // --- All inputs scoped using the EXACT formcontrolname values from DOM inspection ---
        this.orgNameInput = page.locator('input[formcontrolname="organizationName"]');
        this.landLineInput = page.locator('input[formcontrolname="landLine"]');
        this.mobileInput = page.locator('input[formcontrolname="mobileNo"]');
        this.emailInput = page.locator('input[formcontrolname="emailId"]');
        this.addressInput = page.locator('textarea[formcontrolname="organizationAddress"]');
        this.contactPersonNameInput = page.locator('input[formcontrolname="contactPersonName"]');
        this.contactPersonMobInput = page.locator('input[formcontrolname="contactPersonMob"]');
        this.registrationDateInput = page.locator('input[formcontrolname="registrationDate"]');
        this.cinNoInput = page.locator('input[formcontrolname="cinNo"]');
        this.panNoInput = page.locator('input[formcontrolname="panNo"]');
        this.gstNoInput = page.locator('input[formcontrolname="gstNo"]');
        this.orgLatitudeInput = page.locator('input[formcontrolname="orgLatitude"]');
        this.orgLongitudeInput = page.locator('input[formcontrolname="orgLongitude"]');
        this.orgLocationNameInput = page.locator('input[formcontrolname="orgLocationName"]');

        // Buttons
        this.saveButton = page.getByRole('button', { name: /Save|Submit|Create/i }).last();
        this.successMessage = page.locator('.mat-mdc-snack-bar-container, .toast-message, snack-bar-container').last();
    }

    async waitForPageLoad() {
        await this.page.waitForLoadState('networkidle');
        await this.addOrganizationButton.waitFor({ state: 'visible', timeout: 15000 });
    }

    async clickAddOrganization() {
        await this.addOrganizationButton.waitFor({ state: 'visible', timeout: 15000 });
        await this.addOrganizationButton.click();
        // Wait for Organization Name input to confirm the form is open
        await this.orgNameInput.waitFor({ state: 'visible', timeout: 10000 });
        await this.page.waitForTimeout(500);
    }

    /**
     * Selects an option from a mat-select dropdown identified by its formcontrolname.
     */
    async selectDropdown(formControlName: string, optionText: string) {
        const dropdown = this.page.locator(`mat-select[formcontrolname="${formControlName}"]`);
        await dropdown.waitFor({ state: 'visible', timeout: 5000 });
        await dropdown.click({ force: true });
        const option = this.page.locator('mat-option').filter({ hasText: new RegExp(`^\\s*${optionText}\\s*$`, 'i') }).first();
        await option.waitFor({ state: 'visible', timeout: 5000 });
        await option.click({ force: true });
        await this.page.waitForTimeout(500);
    }

    /**
     * Selects a mat-select dropdown identified by its ID (for dropdowns without formcontrolname e.g. Country/State).
     */
    async selectDropdownById(matSelectId: string, optionText: string) {
        const dropdown = this.page.locator(`mat-select#${matSelectId}`);
        await dropdown.waitFor({ state: 'visible', timeout: 5000 });
        await dropdown.click({ force: true });
        const option = this.page.locator('mat-option').filter({ hasText: new RegExp(`^\\s*${optionText}\\s*$`, 'i') }).first();
        await option.waitFor({ state: 'visible', timeout: 5000 });
        await option.click({ force: true });
        await this.page.waitForTimeout(500);
    }

    /**
     * Selects a mat-select dropdown identified by its mat-label text.
     */
    async selectDropdownByLabel(labelText: string | RegExp, optionText: string) {
        const dropdown = this.page.locator('mat-form-field').filter({ hasText: labelText }).locator('mat-select');
        await dropdown.waitFor({ state: 'visible', timeout: 5000 });
        await dropdown.click({ force: true });
        // Wait for the CDK overlay panel to appear
        await this.page.locator('.cdk-overlay-container mat-option').first().waitFor({ state: 'visible', timeout: 15000 });
        
        const option = this.page.locator('mat-option').filter({ hasText: new RegExp(`^\\s*${optionText}\\s*$`, 'i') }).first();
        await option.waitFor({ state: 'visible', timeout: 10000 });
        await option.click({ force: true });
        
        await this.page.waitForTimeout(1000);
        await this.page.waitForLoadState('networkidle');
    }

    /**
     * Selects the first non-placeholder option from a mat-select identified by its label.
     */
    async selectFirstOptionByLabel(labelText: string | RegExp) {
        const dropdown = this.page.locator('mat-form-field').filter({ hasText: labelText }).locator('mat-select');
        await dropdown.waitFor({ state: 'visible', timeout: 5000 });
        await dropdown.click({ force: true });
        // Wait for the CDK overlay panel to appear before picking nth(0)
        const option = this.page.locator('.cdk-overlay-container mat-option').first();
        await option.waitFor({ state: 'visible', timeout: 15000 });
        await option.click({ force: true });
        await this.page.waitForTimeout(1000);
        await this.page.waitForLoadState('networkidle');
    }

    /**
     * Fills the entire registration form with accurate selectors.
     */
    async fillRegistrationForm(details: OrganizationDetails) {
        await this.orgNameInput.fill(details.orgName);

        if (details.orgType) await this.selectDropdown('organizationType', details.orgType);
        if (details.landLine) await this.landLineInput.fill(details.landLine);
        if (details.mobileNo) await this.mobileInput.fill(details.mobileNo);
        if (details.emailId) await this.emailInput.fill(details.emailId);
        
        if (details.contactPersonName) await this.contactPersonNameInput.fill(details.contactPersonName);
        if (details.contactPersonMob) await this.contactPersonMobInput.fill(details.contactPersonMob);
        
        // Fill 'Code' fields (CIN, PAN, GST) and tab out to trigger any associated logic
        if (details.cinNo) {
            await this.cinNoInput.fill(details.cinNo);
            await this.cinNoInput.press('Tab');
        }
        if (details.panNo) {
            await this.panNoInput.fill(details.panNo);
            await this.panNoInput.press('Tab');
        }
        if (details.gstNo) {
            await this.gstNoInput.fill(details.gstNo);
            await this.gstNoInput.press('Tab');
        }

        // Wait for any potential auto-lookups/resets (e.g. from GST) to settle
        await this.page.waitForTimeout(1000);

        // Geographics: Selecting these first because they might reset Address in some ERPs
        if (details.country) await this.selectDropdownByLabel(/Country/i, details.country);
        if (details.state) await this.selectDropdownByLabel(/State/i, details.state);
        if (details.district) {
            details.district === '__first__'
                ? await this.selectFirstOptionByLabel(/District/i)
                : await this.selectDropdownByLabel(/District/i, details.district);
        }
        if (details.taluka) {
            details.taluka === '__first__'
                ? await this.selectFirstOptionByLabel(/Talukas|Taluka/i)
                : await this.selectDropdownByLabel(/Talukas|Taluka/i, details.taluka);
        }
        if (details.village) {
            details.village === '__first__'
                ? await this.selectFirstOptionByLabel(/Village/i)
                : await this.selectDropdownByLabel(/Village/i, details.village);
        }

        // Geo coordinates and location name
        if (details.orgLatitude) await this.orgLatitudeInput.fill(details.orgLatitude);
        if (details.orgLongitude) await this.orgLongitudeInput.fill(details.orgLongitude);
        if (details.orgLocationName) await this.orgLocationNameInput.fill(details.orgLocationName);

        // Wait for any potential auto-lookups/resets to fully settle before final inputs
        await this.page.waitForTimeout(1500);

        // --- FINAL TOUCH: Fill Registration Date and Address ---
        
        if (details.registrationDate) {
            await this.registrationDateInput.scrollIntoViewIfNeeded();
            
            // Try to click the calendar icon to open the picker
            const calendarIcon = this.page.locator('mat-form-field').filter({ hasText: /Date of Registration/i }).locator('mat-datepicker-toggle button');
            if (await calendarIcon.isVisible()) {
                await calendarIcon.click();
                // Wait for the calendar overlay and click "today" if it exists
                const todayCell = this.page.locator('.mat-calendar-body-today');
                try {
                    await todayCell.waitFor({ state: 'visible', timeout: 3000 });
                    await todayCell.click();
                    await this.page.waitForTimeout(500);
                } catch (e) {
                    // Fallback to manual entry if calendar doesn't show today cell
                    await this.page.keyboard.press('Escape');
                    await this.registrationDateInput.fill(details.registrationDate);
                }
            } else {
                // No icon found, fallback to manual entry
                await this.registrationDateInput.click({ force: true });
                await this.registrationDateInput.fill(details.registrationDate);
            }
            
            await this.registrationDateInput.press('Tab');
            await this.page.waitForTimeout(500);
        }

        if (details.address) {
            await this.addressInput.scrollIntoViewIfNeeded();
            await this.addressInput.click({ force: true });
            await this.addressInput.focus();
            await this.page.keyboard.press('Control+A');
            await this.page.keyboard.press('Backspace');
            await this.addressInput.fill(details.address);
            // Tab out to ensure validation logic runs
            await this.addressInput.press('Tab');
            await this.page.waitForTimeout(500);
        }
    }

    async submitForm() {
        await this.saveButton.click();
        await this.page.waitForLoadState('networkidle');
    }

    async verifySuccess() {
        try {
            await this.successMessage.waitFor({ state: 'visible', timeout: 8000 });
            const text = await this.successMessage.innerText();
            console.log('Success Message:', text);
            expect(text.toLowerCase()).toMatch(/(success|saved|created)/);
        } catch (error) {
            // Check for any visible snack-bar text even if it doesn't match success
            const errorText = await this.successMessage.textContent();
            console.error('Registration failed! Error message on screen:', errorText);
            throw new Error(`Registration failed! Message: ${errorText}`);
        }
    }
}
