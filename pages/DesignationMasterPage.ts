import { Page, Locator, expect } from '@playwright/test';

export class DesignationMasterPage {
    readonly page: Page;
    readonly addDesignationButton: Locator;
    readonly organizationDropdown: Locator;
    readonly departmentDropdown: Locator;
    readonly designationNameInput: Locator;
    readonly saveButton: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        // Common pattern for ADD button in this ERP
        this.addDesignationButton = page.locator('button:visible, a:visible, .btn:visible')
            .filter({ hasText: /Add Designation|Add New|Add/i }).first();

        // Use aria-based locator discovered from previous department master work
        this.organizationDropdown = page.getByRole('combobox', { name: /Select Organization Name/i }).first();
        this.departmentDropdown = page.getByRole('combobox', { name: /Select Department Name|Department/i }).first();
        this.designationNameInput = page.locator('input[formcontrolname="designationName"]');

        // Buttons
        this.saveButton = page.getByRole('button', { name: /Save|Submit|Create/i }).last();
        this.successMessage = page.locator('.mat-mdc-snack-bar-container, .toast-message, snack-bar-container').last();
    }

    async waitForPageLoad() {
        await this.page.waitForLoadState('networkidle');
        await this.addDesignationButton.waitFor({ state: 'visible', timeout: 15000 });
    }

    async clickAddDesignation() {
        await this.addDesignationButton.waitFor({ state: 'visible', timeout: 10000 });
        await this.addDesignationButton.click({ force: true });
        // Wait for the form to open (designation name should be visible)
        await this.designationNameInput.waitFor({ state: 'visible', timeout: 15000 });
    }

    /**
     * Selects the last organization in the dropdown (most recently created if sorted by ID).
     */
    async selectMostRecentOrganization() {
        await this.organizationDropdown.waitFor({ state: 'visible', timeout: 10000 });
        await this.organizationDropdown.click({ force: true });
        
        // Wait for options to appear in the overlay
        const overlay = this.page.locator('.cdk-overlay-container');
        const options = overlay.locator('mat-option');
        await options.first().waitFor({ state: 'visible', timeout: 10000 });
        
        // Click the last option
        await options.last().click({ force: true });
        await this.page.waitForTimeout(1000); // Wait for dropdown to close and stabilize
    }

    /**
     * Selects the last department in the dropdown (most recently created).
     */
    async selectMostRecentDepartment() {
        // Ensure the dropdown is visible and give a moment for child options to load from the server
        await this.departmentDropdown.waitFor({ state: 'visible', timeout: 10000 });
        await this.page.waitForTimeout(1500); 
        
        await this.departmentDropdown.click({ force: true });
        
        // Wait for options to appear in the overlay
        const overlay = this.page.locator('.cdk-overlay-container');
        const options = overlay.locator('mat-option');
        
        // Wait for at least one option to be visible
        await options.first().waitFor({ state: 'visible', timeout: 15000 });
        
        // Click the last option
        const lastOption = options.last();
        await lastOption.scrollIntoViewIfNeeded();
        await lastOption.click({ force: true });
        
        // Wait for dropdown to close
        await this.page.waitForTimeout(1000);
    }

    async enterDesignationName(name: string) {
        await this.designationNameInput.fill(name);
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
            console.log('Designation Master Notification:', text);
            expect(text.toLowerCase()).toMatch(/(success|saved|created)/);
        } catch (e) {
            const errorText = await this.successMessage.innerText().catch(() => 'No message visible');
            throw new Error(`Designation registration failed! message: ${errorText}`);
        }
    }
}
