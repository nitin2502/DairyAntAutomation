import { Page, Locator, expect } from '@playwright/test';

export class DepartmentMasterPage {
    readonly page: Page;
    readonly addDepartmentButton: Locator;
    readonly organizationDropdown: Locator;
    readonly departmentNameInput: Locator;
    readonly saveButton: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        // Common pattern for ADD button in this ERP
        this.addDepartmentButton = page.locator('button:visible, a:visible, .btn:visible')
            .filter({ hasText: /Add Department|Add New|Add/i }).first();

        // Use aria-based locator discovered from previous failures
        this.organizationDropdown = page.getByRole('combobox', { name: /Select Organization Name/i }).first();
        this.departmentNameInput = page.locator('input[formcontrolname="departmentName"]');

        // Buttons
        this.saveButton = page.getByRole('button', { name: /Save|Submit|Create/i }).last();
        this.successMessage = page.locator('.mat-mdc-snack-bar-container, .toast-message, snack-bar-container').last();
    }

    async waitForPageLoad() {
        await this.page.waitForLoadState('networkidle');
        await this.addDepartmentButton.waitFor({ state: 'visible', timeout: 15000 });
    }

    async clickAddDepartment() {
        await this.addDepartmentButton.waitFor({ state: 'visible', timeout: 10000 });
        await this.addDepartmentButton.click({ force: true });
        // Wait for the form to open (department name should be visible)
        await this.departmentNameInput.waitFor({ state: 'visible', timeout: 15000 });
    }

    /**
     * Selects an organization from the dropdown.
     * @param orgName The organization name to select.
     */
    async selectOrganization(orgName: string) {
        await this.organizationDropdown.click();
        // Wait for options and select by text
        const option = this.page.locator('mat-option').filter({ hasText: new RegExp(`^\\s*${orgName}\\s*$`, 'i') }).first();
        await option.waitFor({ state: 'visible', timeout: 10000 });
        await option.click();
    }

    /**
     * Selects the last organization in the dropdown (most recently created if sorted by ID).
     */
    async selectMostRecentOrganization() {
        await this.organizationDropdown.waitFor({ state: 'visible', timeout: 10000 });
        await this.organizationDropdown.click({ force: true });
        
        // Wait for options to appear
        const options = this.page.locator('mat-option');
        await options.first().waitFor({ state: 'visible', timeout: 10000 });
        
        // Click the last option
        await options.last().click({ force: true });
        await this.page.waitForTimeout(500);
    }

    async enterDepartmentName(name: string) {
        await this.departmentNameInput.fill(name);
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
            console.log('Department Master Notification:', text);
            expect(text.toLowerCase()).toMatch(/(success|saved|created)/);
        } catch (e) {
            const errorText = await this.successMessage.innerText().catch(() => 'No message visible');
            throw new Error(`Department registration failed! message: ${errorText}`);
        }
    }
}
