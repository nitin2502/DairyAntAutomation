import { Page, Locator, expect } from '@playwright/test';

export class UserRegistrationPage {
    readonly page: Page;
    readonly addUserButton: Locator;
    readonly dialog: Locator;
    
    readonly orgNameDropdown: Locator;
    readonly nameInput: Locator;
    readonly mobileNoInput: Locator;
    readonly emailIdInput: Locator;
    readonly userTypeDropdown: Locator;
    readonly departmentNameDropdown: Locator;
    readonly designationNameDropdown: Locator;
    readonly usernameInput: Locator;
    readonly passwordInput: Locator;
    readonly addressInput: Locator;
    readonly submitButton: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;
        this.addUserButton = page.getByRole('button', { name: /Add User/i });
        
        // Form is inside a dialog
        this.dialog = page.getByRole('dialog', { name: /User Registration/i });
        
        this.orgNameDropdown = this.dialog.getByRole('combobox', { name: /Organization/i });
        this.nameInput = this.dialog.getByRole('textbox', { name: /^Name$/i });
        this.mobileNoInput = this.dialog.getByRole('textbox', { name: /Mobile No/i });
        this.emailIdInput = this.dialog.getByRole('textbox', { name: /Email ID/i });
        this.userTypeDropdown = this.dialog.getByRole('combobox', { name: /User Type/i });
        this.departmentNameDropdown = this.dialog.getByRole('combobox', { name: /Department/i });
        this.designationNameDropdown = this.dialog.getByRole('combobox', { name: /Designation/i });
        this.usernameInput = this.dialog.getByRole('textbox', { name: /^Username$/i });
        this.passwordInput = this.dialog.getByRole('textbox', { name: /Password/i });
        this.addressInput = this.dialog.getByRole('textbox', { name: /Address/i });
        
        this.submitButton = this.dialog.getByRole('button', { name: /Submit/i });
        this.successMessage = page.locator('.mat-mdc-snack-bar-container, .toast-message, snack-bar-container').last();
    }

    async waitForPageLoad() {
        await this.page.waitForLoadState('networkidle');
        await this.addUserButton.waitFor({ state: 'visible', timeout: 15000 });
    }

    async clickAddUser() {
        await this.addUserButton.click();
        await this.dialog.waitFor({ state: 'visible', timeout: 10000 });
    }

    async selectLastOptionFromDropdown(dropdown: Locator) {
        await dropdown.waitFor({ state: 'visible' });
        await dropdown.scrollIntoViewIfNeeded();
        await dropdown.click({ force: true });
        
        const options = this.page.locator('.cdk-overlay-container mat-option');
        await options.first().waitFor({ state: 'visible', timeout: 15000 });
        await options.last().click({ force: true });
        await this.page.waitForTimeout(1000); // Allow dependents to unlock
    }

    async fillUserForm(details: any) {
        // 1. Organization
        await this.selectLastOptionFromDropdown(this.orgNameDropdown);
        
        // 2. Personal Info
        await this.nameInput.fill(details.name);
        await this.mobileNoInput.fill(details.mobile);
        await this.emailIdInput.fill(details.email);
        
        // 3. User Type
        await this.selectLastOptionFromDropdown(this.userTypeDropdown);
        
        // 4. Department & Designation
        if (await this.departmentNameDropdown.isEnabled()) {
            await this.selectLastOptionFromDropdown(this.departmentNameDropdown);
        }
        if (await this.designationNameDropdown.isEnabled()) {
            await this.selectLastOptionFromDropdown(this.designationNameDropdown);
        }
        
        // 5. Credentials
        await this.usernameInput.fill(details.username);
        await this.passwordInput.fill(details.password);
        
        // 6. Address
        await this.addressInput.fill(details.address);
    }

    async clickSubmit() {
        await this.submitButton.click();
    }

    async verifySuccess() {
        try {
            await this.successMessage.waitFor({ state: 'visible', timeout: 10000 });
            const text = await this.successMessage.innerText();
            console.log('User Registration Notification:', text);
            expect(text.toLowerCase()).toMatch(/(success|saved|created)/);
        } catch (e) {
            const errorText = await this.successMessage.innerText().catch(() => 'No message visible');
            throw new Error(`User registration failed! message: ${errorText}`);
        }
    }
}
