import { Page, Locator, expect } from '@playwright/test';

export interface CreateRateCardDetails {
    orgName: string;
    milkType: string;
    baseFat: string;
    baseSnf: string;
    baseRate: string;
    groupType: string;
    rateCardName?: string;
    fatFrom?: string;
    fatTo?: string;
    fatRate?: string;
    snfFrom?: string;
    snfTo?: string;
    snfRate?: string;
}

export class CreateRateCardPage {
    readonly page: Page;
    readonly addRateCardButton: Locator;

    // Form Locators
    readonly orgDropdown: Locator;
    readonly milkTypeDropdown: Locator;
    readonly baseFatInput: Locator;
    readonly baseSnfInput: Locator;
    readonly baseRateInput: Locator;
    readonly groupTypeDropdown: Locator;
    readonly rateCardNameInput: Locator;
    
    // Fat & Snf Config
    readonly fatFromInput: Locator;
    readonly fatToInput: Locator;
    readonly fatRateInput: Locator;
    readonly fatAddButton: Locator;

    readonly snfFromInput: Locator;
    readonly snfToInput: Locator;
    readonly snfRateInput: Locator;
    readonly snfAddButton: Locator;

    readonly fatGroup: Locator;
    readonly snfGroup: Locator;

    readonly submitButton: Locator;
    readonly cancelButton: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        // Find Add button - "+ Add Rate Card"
        this.addRateCardButton = page.getByRole('button', { name: /Add Rate Card/i }).first();

        const matFormField = (label: string | RegExp) => page.locator('mat-form-field').filter({ hasText: label });

        this.orgDropdown = matFormField(/Select Organization Name/i).locator('mat-select').last();
        this.milkTypeDropdown = matFormField(/Milk Type/i).locator('mat-select').last();
        this.baseFatInput = matFormField(/Base FAT/i).locator('input').last();
        this.baseSnfInput = matFormField(/Base SNF/i).locator('input').last();
        this.baseRateInput = matFormField(/Base Rate/i).locator('input').last();
        this.groupTypeDropdown = matFormField(/Select Group Type/i).locator('mat-select').last();
        this.rateCardNameInput = matFormField(/Rate Card Name/i).locator('input').last();

        // Improved scoped locators for FAT and SNF sections
        this.fatGroup = page.locator('div, .card, fieldset').filter({ has: page.locator('h6, span, label, b').filter({ hasText: /^FAT$/i }) }).first();
        this.snfGroup = page.locator('div, .card, fieldset').filter({ has: page.locator('h6, span, label, b').filter({ hasText: /^SNF$/i }) }).first();

        this.fatFromInput = this.fatGroup.locator('input[placeholder="From"]');
        this.fatToInput = this.fatGroup.locator('input[placeholder="To"]');
        this.fatRateInput = this.fatGroup.locator('input[placeholder="Rate Rs.."]');
        this.fatAddButton = this.fatGroup.locator('button').filter({ hasText: /\\+|ADD/i }).first();

        this.snfFromInput = this.snfGroup.locator('input[placeholder="From"]');
        this.snfToInput = this.snfGroup.locator('input[placeholder="To"]');
        this.snfRateInput = this.snfGroup.locator('input[placeholder="Rate Rs.."]');
        this.snfAddButton = this.snfGroup.locator('button').filter({ hasText: /\\+|ADD/i }).first();

        this.submitButton = page.getByRole('button', { name: /Submit/i });
        this.cancelButton = page.getByRole('button', { name: /Cancel/i });
        this.successMessage = page.locator('.mat-mdc-snack-bar-container, .toast-message, snack-bar-container').last();
    }

    async waitForPageLoad() {
        await this.page.waitForLoadState('domcontentloaded');
        await this.addRateCardButton.waitFor({ state: 'visible', timeout: 15000 });
    }

    async clickAddRateCard() {
        const addButton = this.page.locator('button:visible, a:visible').filter({ hasText: /Add/i }).last();
        await addButton.click();
        await this.baseFatInput.waitFor({ state: 'visible', timeout: 15000 });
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

        await this.page.waitForTimeout(1000);
    }

    async fillRateCardForm(details: CreateRateCardDetails) {
        console.log('Filling Create Rate Card form...');

        if (details.orgName) {
            await this.selectMatDropdown(this.orgDropdown, details.orgName);
        }

        if (details.milkType) {
            await this.selectMatDropdown(this.milkTypeDropdown, details.milkType);
        }

        if (details.baseFat) {
            await this.baseFatInput.fill(details.baseFat);
        }

        if (details.baseSnf) {
            await this.baseSnfInput.fill(details.baseSnf);
        }

        if (details.baseRate) {
            await this.baseRateInput.fill(details.baseRate);
        }

        if (details.groupType) {
            await this.selectMatDropdown(this.groupTypeDropdown, details.groupType);
        }

        // Avoid clicking rateCardName as it builds automatically and may trigger re-renders that clear sibling inputs
        if (details.rateCardName) {
            await this.rateCardNameInput.fill(details.rateCardName);
        }

        console.log('Filling FAT/SNF ranges...');
        
        // Helper to fill based on placeholder or mat-form-field label using index (0 for FAT, 1 for SNF)
        const fillRangeField = async (label: string, value: string, index: number, section: string) => {
            let field = this.page.locator('mat-form-field').filter({ hasText: new RegExp(label, 'i') }).locator('input').nth(index);
            
            // Fallback to simple placeholder
            if (!(await field.isVisible().catch(() => false))) {
                field = this.page.locator(`input[placeholder*="${label}"]`).nth(index);
            }
            // Another fallback for exact match labels
            if (!(await field.isVisible().catch(() => false))) {
                 field = this.page.getByLabel(new RegExp(label, 'i')).nth(index);
            }

            if (await field.isVisible().catch(() => false)) {
                console.log(`- ${section} ${label}: ${value} (Found)`);
                await field.clear().catch(() => {});
                await field.fill(value);
            } else {
                console.log(`  WARNING: ${section} ${label} not found or not visible at index ${index}.`);
            }
        };

        if (details.fatFrom) await fillRangeField('From', details.fatFrom, 0, 'FAT');
        if (details.fatTo) await fillRangeField('To', details.fatTo, 0, 'FAT');
        if (details.fatRate) await fillRangeField('Rate Rs', details.fatRate, 0, 'FAT');
        
        if (details.fatFrom || details.fatTo || details.fatRate) {
            console.log('Clicking FAT Add button...');
            // Find the '+' or 'Add' button for FAT (usually the first one after the main 'Add Rate Card' button)
            const btn = this.page.locator('button').filter({ hasText: /^\s*(\+|ADD)\s*$/i }).nth(0);
            if (await btn.isVisible().catch(() => false)) {
                 await btn.click({ force: true });
                 await this.page.waitForTimeout(500);
            } else {
                 console.log('  WARNING: FAT Add button not found.');
            }
        }

        if (details.snfFrom) await fillRangeField('From', details.snfFrom, 1, 'SNF');
        if (details.snfTo) await fillRangeField('To', details.snfTo, 1, 'SNF');
        if (details.snfRate) await fillRangeField('Rate Rs', details.snfRate, 1, 'SNF');
        
        if (details.snfFrom || details.snfTo || details.snfRate) {
            console.log('Clicking SNF Add button...');
            // Find the '+' or 'Add' button for SNF
            const btn = this.page.locator('button').filter({ hasText: /^\s*(\+|ADD)\s*$/i }).nth(1);
            if (await btn.isVisible().catch(() => false)) {
                 await btn.click({ force: true });
                 await this.page.waitForTimeout(500);
            } else {
                 console.log('  WARNING: SNF Add button not found.');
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
            expect(resp.toLowerCase()).toMatch(/(success|saved|created|updated)/);
        } catch (e) {
            const error = await this.successMessage.innerText().catch(() => 'No result toast visible');
            throw new Error(`Rate Card creation failure: ${error}`);
        }
    }
}
