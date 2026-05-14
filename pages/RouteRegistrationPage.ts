import { Page, Locator, expect } from '@playwright/test';

export interface RouteDetails {
    orgName: string;
    unitName: string;
    routeCode: string;
    routeName: string;
    routeType: string;
    state?: string;
    district?: string;
    taluka?: string;
    village?: string;
    areas?: string;
}

export class RouteRegistrationPage {
    readonly page: Page;
    readonly addRouteButton: Locator;
    
    // Form Locators
    readonly orgDropdown: Locator;
    readonly unitDropdown: Locator;
    readonly routeCodeInput: Locator;
    readonly routeNameInput: Locator;
    readonly routeTypeDropdown: Locator;
    readonly stateDropdown: Locator;
    readonly districtDropdown: Locator;
    readonly talukaDropdown: Locator;
    readonly villageDropdown: Locator;
    readonly areasInput: Locator;
    readonly addAreaButton: Locator;
    
    readonly submitButton: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;
        this.addRouteButton = page.locator('button:visible, a:visible').filter({ hasText: /Add Route Registration|Add Route/i }).first();
        if (!this.addRouteButton) {
            this.addRouteButton = page.getByRole('button', { name: /Add/i }).first();
        }
        
        const matFormField = (label: string | RegExp) => page.locator('mat-form-field').filter({ hasText: label });

        this.orgDropdown = matFormField(/Select Organization Name/i).locator('mat-select').last();
        this.unitDropdown = matFormField(/Select Unit Name/i).locator('mat-select').last();
        this.routeCodeInput = matFormField(/Route Code/i).locator('input').first();
        this.routeNameInput = page.locator('input[formcontrolname="routeName"]');
        this.routeTypeDropdown = matFormField(/Select Route Type/i).locator('mat-select').last();
        
        this.stateDropdown = matFormField(/Select State/i).locator('mat-select').last();
        this.districtDropdown = matFormField(/Select District/i).locator('mat-select').last();
        this.talukaDropdown = matFormField(/Select Taluka/i).locator('mat-select').last();
        this.villageDropdown = matFormField(/Search Town\/Village/i).locator('mat-select').last();
        
        const areaField = matFormField(/Enter Areas\/Localities/i);
        this.areasInput = areaField.locator('input').first();
        this.addAreaButton = areaField.locator('button').filter({ hasText: /Add/i }).or(this.page.locator('button').filter({ hasText: /Add/i }).last());

        this.submitButton = page.getByRole('button', { name: /Submit/i });
        this.successMessage = page.locator('.mat-mdc-snack-bar-container, .toast-message, snack-bar-container').last();
    }

    async waitForPageLoad() {
        await this.page.waitForLoadState('networkidle');
        await this.addRouteButton.waitFor({ state: 'visible', timeout: 15000 });
    }

    async clickAddRoute() {
        console.log('Clicking Add Route button...');
        // Try multiple locators if necessary
        const addButton = this.page.locator('button:visible, a:visible').filter({ hasText: /Add/i }).last();
        await addButton.waitFor({ state: 'visible', timeout: 8000 });
        await addButton.click();
        
        // Wait for the form to appear
        await this.routeNameInput.waitFor({ state: 'visible', timeout: 15000 }).catch(async () => {
             console.log('Primary Add button failed to open form, trying fallback button...');
             await this.page.getByRole('button', { name: /Add|Create|Registration/i }).first().click();
             await this.routeNameInput.waitFor({ state: 'visible', timeout: 10000 });
        });
        
        await this.page.waitForTimeout(1000);
    }

    private async selectMatDropdown(dropdown: Locator, optionText: string | '__first__') {
        console.log(`Selecting dropdown: ${optionText}`);
        await dropdown.scrollIntoViewIfNeeded();
        await dropdown.waitFor({ state: 'visible', timeout: 10000 });
        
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
            targetOption = this.page.locator(optionSelector).filter({ hasText: new RegExp(`^\\s*${optionText}\\s*$`, 'i') }).first();
        }
        
        await targetOption.scrollIntoViewIfNeeded();
        await targetOption.click({ force: true }).catch(() => targetOption.dispatchEvent('click'));
        
        await this.page.waitForTimeout(1000);
        await this.page.waitForLoadState('networkidle');
    }

    async fillRouteForm(details: RouteDetails) {
        console.log('Filling Route Registration form...');
        
        await this.selectMatDropdown(this.orgDropdown, details.orgName);
        await this.page.waitForTimeout(2000); // Wait for Unit Name to populate
        
        await this.selectMatDropdown(this.unitDropdown, details.unitName);
        
        await this.routeCodeInput.fill(details.routeCode);
        await this.routeNameInput.fill(details.routeName);
        
        await this.selectMatDropdown(this.routeTypeDropdown, details.routeType);
        
        // Geographics
        await this.selectMatDropdown(this.stateDropdown, details.state || 'Maharashtra');
        await this.selectMatDropdown(this.districtDropdown, details.district || '__first__');
        await this.selectMatDropdown(this.talukaDropdown, details.taluka || '__first__');
        await this.selectMatDropdown(this.villageDropdown, details.village || '__first__');
        
        if (details.areas) {
            await this.areasInput.fill(details.areas);
            console.log('Clicking "Add" area button...');
            await this.addAreaButton.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
            await this.addAreaButton.click({ force: true });
        }

        console.log('Form filling complete.');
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
            throw new Error(`Route registration failure: ${error}`);
        }
    }
}
