import { Page, Locator, expect } from '@playwright/test';

export class BankAccountMasterPage {
    readonly page: Page;
    readonly organizationDropdown: Locator;
    readonly unitNameDropdown: Locator;
    readonly bankNameDropdown: Locator;
    readonly branchNameInput: Locator;
    readonly ifscCodeInput: Locator;
    readonly accountNumberInput: Locator;
    readonly accountHolderNameInput: Locator;
    readonly saveButton: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        // Skip search fields by using .last() during interaction
        this.organizationDropdown = page.getByRole('combobox', { name: /Organization/i });
        this.unitNameDropdown = page.getByRole('combobox', { name: /Unit/i });
        this.bankNameDropdown = page.getByRole('combobox', { name: /Bank/i });
        
        // Input fields - targeted by exact label to ensure reliability
        this.branchNameInput = page.getByRole('textbox', { name: /^Branch Name$/i });
        this.ifscCodeInput = page.getByRole('textbox', { name: /^IFSC Code$/i });
        this.accountNumberInput = page.getByRole('textbox', { name: /^Account Number$/i });
        this.accountHolderNameInput = page.getByRole('textbox', { name: /^Account Holder Name$/i });

        // Buttons
        this.saveButton = page.getByRole('button', { name: /Submit/i }).last();
        this.successMessage = page.locator('.mat-mdc-snack-bar-container, .toast-message, snack-bar-container').last();
    }

    async waitForPageLoad() {
        await this.page.waitForLoadState('networkidle');
        await this.organizationDropdown.last().waitFor({ state: 'visible', timeout: 15000 });
    }

    /**
     * Selects the last organization and waits for dependents.
     */
    async selectMostRecentOrganization() {
        await this.organizationDropdown.last().scrollIntoViewIfNeeded();
        await this.organizationDropdown.last().click({ force: true });
        
        const options = this.page.locator('.cdk-overlay-container mat-option');
        await options.first().waitFor({ state: 'visible', timeout: 15000 });
        
        const target = options.last();
        await target.click({ force: true });
        
        // Wait for potential UI refresh/list population
        await this.page.waitForTimeout(2000);
    }

    async selectFirstUnit() {
        const unitLabel = this.unitNameDropdown.last();
        await unitLabel.scrollIntoViewIfNeeded();
        
        // Forcefully click and try to select to ensure forms dependents trigger
        await unitLabel.click({ force: true });
        await this.page.waitForTimeout(1000);
        
        const options = this.page.locator('.cdk-overlay-container mat-option');
        if (await options.count() > 0) {
            await options.first().waitFor({ state: 'visible' });
            await options.first().click({ force: true });
            await this.page.waitForTimeout(1000);
        } else {
            await this.page.keyboard.press('Escape'); // close if empty
        }
    }

    async selectRandomBank() {
        const bankLabel = this.bankNameDropdown.last();
        await bankLabel.waitFor({ state: 'visible', timeout: 10000 });
        await bankLabel.scrollIntoViewIfNeeded();
        await bankLabel.click({ force: true });
        
        const options = this.page.locator('.cdk-overlay-container mat-option');
        await options.first().waitFor({ state: 'visible', timeout: 15000 });
        
        const target = options.last();
        const text = await target.innerText();
        console.log(`Selecting bank: ${text}`);
        await target.click({ force: true });
        
        // IMPORTANT: Allow form to settle/dependency logic to run
        await this.page.waitForTimeout(2500);
    }

    async enterAccountDetails(details: { holder: string, number: string, branch: string, ifsc: string }) {
        // Use .last() and .waitFor() for every field to ensure we take the registration one
        await this.branchNameInput.last().waitFor({ state: 'visible' });
        await this.branchNameInput.last().fill(details.branch);
        
        await this.ifscCodeInput.last().waitFor({ state: 'visible' });
        await this.ifscCodeInput.last().fill(details.ifsc);
        
        await this.accountNumberInput.last().waitFor({ state: 'visible' });
        await this.accountNumberInput.last().fill(details.number);
        
        await this.accountHolderNameInput.last().waitFor({ state: 'visible' });
        await this.accountHolderNameInput.last().fill(details.holder);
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
            console.log('Bank Account Notification:', text);
            expect(text.toLowerCase()).toMatch(/(success|saved|created)/);
        } catch (e) {
            const errorText = await this.successMessage.innerText().catch(() => 'No message visible');
            throw new Error(`Bank Account registration failed! message: ${errorText}`);
        }
    }
}
