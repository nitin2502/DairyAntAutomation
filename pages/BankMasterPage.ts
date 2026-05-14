import { Page, Locator, expect } from '@playwright/test';

export class BankMasterPage {
    readonly page: Page;
    readonly addBankButton: Locator;
    readonly organizationDropdown: Locator;
    readonly bankNameInput: Locator;
    readonly accountNoInput: Locator;
    readonly ifscCodeInput: Locator;
    readonly branchNameInput: Locator;
    readonly saveButton: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        // Common pattern for ADD button in this ERP
        this.addBankButton = page.locator('button:visible, a:visible, .btn:visible')
            .filter({ hasText: /Add Bank|Add New|Add/i }).first();

        // Use aria-based locator discovered from previous master work
        this.organizationDropdown = page.getByRole('combobox', { name: /Select Organization Name|Organization/i }).first();
        this.bankNameInput = page.getByRole('textbox', { name: /Bank Name/i }).or(page.locator('input[formcontrolname="bankName"]')).first();
        
        // Input fields with likely formcontrolnames - these might be dynamic
        this.accountNoInput = page.locator('input[formcontrolname="accountNumber"], input[formcontrolname="accountNo"]');
        this.ifscCodeInput = page.locator('input[formcontrolname="ifscCode"], input[formcontrolname="ifsc"]');
        this.branchNameInput = page.locator('input[formcontrolname="branchName"], input[formcontrolname="branch"]');

        // Buttons
        this.saveButton = page.getByRole('button', { name: /Save|Submit|Create/i }).last();
        this.successMessage = page.locator('.mat-mdc-snack-bar-container, .toast-message, snack-bar-container').last();
    }

    async waitForPageLoad() {
        await this.page.waitForLoadState('networkidle');
        await this.addBankButton.waitFor({ state: 'visible', timeout: 15000 });
    }

    async clickAddBank() {
        await this.addBankButton.waitFor({ state: 'visible', timeout: 10000 });
        await this.addBankButton.click({ force: true });
        // Initially, only Bank Name and Organization might be visible
        await this.bankNameInput.waitFor({ state: 'visible', timeout: 15000 });
    }

    /**
     * Selects the last organization in the dropdown.
     */
    async selectMostRecentOrganization() {
        await this.organizationDropdown.waitFor({ state: 'visible', timeout: 10000 });
        await this.organizationDropdown.click({ force: true });
        
        const overlay = this.page.locator('.cdk-overlay-container');
        const options = overlay.locator('mat-option');
        await options.first().waitFor({ state: 'visible', timeout: 15000 });
        
        await options.last().click({ force: true });
        await this.page.waitForTimeout(1000); 
    }

    async enterBankName(bankName: string) {
        await this.bankNameInput.waitFor({ state: 'visible', timeout: 10000 });
        // Type part of the name to trigger autocomplete
        await this.bankNameInput.fill(bankName.slice(0, 4));
        await this.page.waitForTimeout(1000); // Wait for list to load
        
        const options = this.page.locator('mat-option, .cdk-overlay-container mat-option');
        try {
            await options.first().waitFor({ state: 'visible', timeout: 10000 });
            await options.filter({ hasText: new RegExp(bankName, 'i') }).first().click();
        } catch (e) {
            console.log('Autocomplete did not appear or match, pressing Tab as fallback.');
            await this.bankNameInput.press('Tab');
        }
        
        // WAIT for dependent fields to potentially become visible
        await this.accountNoInput.waitFor({ state: 'visible', timeout: 8000 }).catch(() => console.log('Account No field delayed appearance.'));
    }

    async enterBankDetails(details: { accountNo: string, ifsc: string, branch: string }) {
        if (await this.accountNoInput.isVisible()) await this.accountNoInput.fill(details.accountNo);
        if (await this.ifscCodeInput.isVisible()) await this.ifscCodeInput.fill(details.ifsc);
        if (await this.branchNameInput.isVisible()) await this.branchNameInput.fill(details.branch);
    }

    async clickSave() {
        await this.saveButton.waitFor({ state: 'visible', timeout: 5000 });
        await this.saveButton.click({ force: true });
        await this.page.waitForLoadState('networkidle');
    }

    async verifySuccess() {
        try {
            await this.successMessage.waitFor({ state: 'visible', timeout: 10000 });
            const text = await this.successMessage.innerText();
            console.log('Bank Master Notification:', text);
            expect(text.toLowerCase()).toMatch(/(success|saved|created)/);
        } catch (e) {
            const errorText = await this.successMessage.innerText().catch(() => 'No message visible');
            throw new Error(`Bank registration failed! message: ${errorText}`);
        }
    }
}
