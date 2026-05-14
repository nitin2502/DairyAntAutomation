import { Page, Locator, expect } from '@playwright/test';

export interface CustomerWiseCuttingDetails {
    orgName?: string;
    unitName?: string;
    customerName?: string;
    advanceAmount?: string;
    advanceType?: 'Fixed Amount' | 'Percentage';
    fodderAmount?: string;
    fodderType?: 'Fixed Amount' | 'Percentage';
}

export class CustomerWiseCuttingPage {
    readonly page: Page;
    readonly addButton: Locator;

    // Form Locators
    readonly orgDropdown: Locator;
    readonly unitDropdown: Locator;
    readonly customerDropdown: Locator;
    
    readonly advanceInput: Locator;
    readonly fodderInput: Locator;

    readonly submitButton: Locator;
    readonly clearButton: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        // The button to add a new cutting might say 'Add' or it's just the form. Assuming there's an add button based on usual patterns
        this.addButton = page.locator('button:visible, a:visible').filter({ hasText: /Add/i }).last();

        const matFormField = (label: string | RegExp) => page.locator('mat-form-field').filter({ hasText: label });

        this.orgDropdown = matFormField(/Select Organization Name/i).locator('mat-select').last();
        this.unitDropdown = matFormField(/Select Unit Name/i).locator('mat-select').last();
        this.customerDropdown = matFormField(/Select Customer Name/i).locator('mat-select').last();
        
        this.advanceInput = matFormField(/Advance/i).locator('input').last();
        this.fodderInput = matFormField(/Fodder/i).locator('input').last();

        this.submitButton = page.getByRole('button', { name: /Submit/i });
        this.clearButton = page.getByRole('button', { name: /Clear/i });
        this.successMessage = page.locator('.mat-mdc-snack-bar-container, .toast-message, snack-bar-container').last();
    }

    async waitForPageLoad() {
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForTimeout(2000);
        await this.addButton.waitFor({ state: 'visible', timeout: 15000 }).catch(() => console.log('Add button not visible initially'));
    }

    async clickAdd() {
        const btn = this.page.locator('button:visible, a:visible').filter({ hasText: /Add/i }).last();
        if (await btn.isVisible().catch(() => false)) {
             await btn.click({ force: true });
        }
        await this.orgDropdown.waitFor({ state: 'visible', timeout: 15000 });
    }

    private async selectMatDropdown(dropdown: Locator, optionText: string) {
        console.log(`Selecting dropdown option: ${optionText}`);
        await dropdown.scrollIntoViewIfNeeded();
        await dropdown.waitFor({ state: 'visible', timeout: 10000 });
        await dropdown.click({ force: true });

        const optionSelector = 'mat-option, mat-mdc-option, [role="option"]';
        await this.page.locator(optionSelector).first().waitFor({ state: 'visible', timeout: 5000 }).catch(async () => {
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
            targetOption = this.page.locator(optionSelector).filter({ hasText: new RegExp(`^\\s*${optionText}\\s*$`, 'i') }).first();
        }

        await targetOption.scrollIntoViewIfNeeded();
        await targetOption.click({ force: true }).catch(() => targetOption.dispatchEvent('click'));
        await this.page.waitForTimeout(500);
    }

    async fillForm(details: CustomerWiseCuttingDetails) {
        console.log('Filling Customer Wise Cutting form...');

        if (details.orgName) {
            await this.selectMatDropdown(this.orgDropdown, details.orgName);
        }

        if (details.unitName) {
            await this.selectMatDropdown(this.unitDropdown, details.unitName);
        }

        if (details.customerName) {
            await this.selectMatDropdown(this.customerDropdown, details.customerName);
        }

        if (details.advanceAmount) {
            await this.advanceInput.fill(details.advanceAmount);
            if (details.advanceType) {
                 // The radio buttons might be mat-radio-button or normal input[type="radio"]
                 // We will find the radio button label containing the type text in the advance row
                 // Let's just find the label "Percentage" or "Fixed Amount" globally since it's probably close by, or use an nth based on order
                 const advanceSection = this.page.locator('mat-form-field').filter({ hasText: /Advance/i }).locator('..'); // go up to common parent
                 // A safer way: just find the radio button by label and click it. The first pair is for advance, second for fodder.
                 const radioIndex = details.advanceType === 'Fixed Amount' ? 0 : 1;
                 const radioGroup = this.page.locator('mat-radio-button, input[type="radio"]').filter({ hasText: new RegExp(details.advanceType, 'i') }).nth(radioIndex === 0 ? 0 : 0); 
                 // Actually, it's safer to just click the text "Percentage" or "Fixed Amount" by index. 
                 // Advance is the first row, Fodder is the second row.
                 // Percentage index: 0 for Advance, 1 for Fodder.
                 // Fixed Amount index: 0 for Advance, 1 for Fodder.
                 const isFixed = details.advanceType === 'Fixed Amount';
                 const radioText = isFixed ? 'Fixed Amount' : 'Percentage';
                 const radioLocator = this.page.locator('mat-radio-button, label').filter({ hasText: new RegExp(`^\\s*${radioText}\\s*$`, 'i') }).nth(0);
                 await radioLocator.click({ force: true });
            }
        }

        if (details.fodderAmount) {
            await this.fodderInput.fill(details.fodderAmount);
            if (details.fodderType) {
                 const isFixed = details.fodderType === 'Fixed Amount';
                 const radioText = isFixed ? 'Fixed Amount' : 'Percentage';
                 const radioLocator = this.page.locator('mat-radio-button, label').filter({ hasText: new RegExp(`^\\s*${radioText}\\s*$`, 'i') }).nth(1);
                 await radioLocator.click({ force: true });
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
            expect(resp.toLowerCase()).toMatch(/(success|saved|created|updated|added)/);
        } catch (e) {
            const error = await this.successMessage.innerText().catch(() => 'No result toast visible');
            throw new Error(`Customer Wise Cutting failure: ${error}`);
        }
    }
}
