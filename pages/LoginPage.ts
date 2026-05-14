import { Page, Locator, expect } from '@playwright/test';

export class LoginPage {
    readonly page: Page;
    readonly usernameInput: Locator;
    readonly passwordInput: Locator;
    readonly loginButton: Locator;

    constructor(page: Page) {
        this.page = page;
        // Material design often involves specific labels and case-sensitive form controls
        this.usernameInput = page.locator('input[formcontrolname="userName" i]').or(page.locator('input[name="userName" i]')).or(page.getByLabel(/Username/i)).or(page.getByPlaceholder(/Username/i)).first();
        this.passwordInput = page.locator('input[formcontrolname="password" i]').or(page.locator('input[name="password" i]')).or(page.getByLabel(/Password/i)).or(page.locator('input[type="password"]')).first();
        this.loginButton = page.locator('button.login-btn').or(page.getByRole('button', { name: /Login/i })).first();
    }

    /**
     * Navigates to the login page.
     */
    async goto() {
        await this.page.goto('/login');
        // Wait for the login form to be visible, ensuring the page has loaded
        await this.usernameInput.waitFor({ state: 'visible' });
    }

    /**
     * Executes the login process.
     * @param username - The username to log in with
     * @param password - The password to log in with
     */
    async login(username: string, password: string) {
        try {
            // Click to ensure focus, then simulate typing so Angular data-binding correctly picks it up.
            await this.usernameInput.click({ force: true });
            await this.usernameInput.pressSequentially(username, { delay: 50 });
            
            await this.passwordInput.click({ force: true });
            await this.passwordInput.pressSequentially(password, { delay: 50 });
            
            // Click the login button
            await this.loginButton.click();
        } catch (error) {
            console.error('Error during login process:', error);
            throw error;
        }
    }

    /**
     * Verifies that the login was successful by checking the URL or an expected element.
     */
    async verifyLoginSuccess() {
        // Here we wait for navigation and check we are not on the login page anymore
        // For Angular apps, checking networkidle or load state can be helpful
        await this.page.waitForLoadState('networkidle');
        
        // Assert that the URL has changed away from the login page, typically to /dashboard or /home
        expect(this.page.url()).not.toContain('/login');
        
        // This validates successful login navigation
    }

    /**
     * Verifies that appropriate error messages are displayed for failed logins
     */
    async verifyLoginFailure() {
        // Assertions for error messages could go here if implementing negative scenarios
        // e.g., expect(page.locator('.error-message')).toBeVisible();
    }
}
