import { Page, Locator, expect } from '@playwright/test';

export interface FarmerDetails {
    orgName: string;
    unitName: string;
    nameInEnglish: string;
    nameInRegional?: string;
    category: 'Individual';
    contactNumber: string;
    email?: string;
    gender: 'Male' | 'Female' | 'Other';
    directTankerPurchase?: boolean;
    cowMilk?: boolean;
    buffaloMilk?: boolean;

    // Address
    state?: string;
    district?: string;
    taluka?: string;
    village?: string;
    address?: string;

    // Procurement
    rateCardGroup: string;
    route: string;

    // Bank
    bankName: string;
    accountHolderName: string;
    accountType: string;
    accountNumber: string;
    ifscCode: string;
    branchName: string;

    // Additional
    panNo?: string;
    aadharNo?: string;
    nddbFarmerID?: string;
    agriStackID?: string;
}

export class FarmerRegistrationPage {
    readonly page: Page;
    readonly addFarmerButton: Locator;

    // Basic Details
    readonly orgDropdown: Locator;
    readonly unitDropdown: Locator;
    readonly nameEnglishInput: Locator;
    readonly nameRegionalInput: Locator;
    readonly categoryIndividualRadio: Locator;
    readonly contactInput: Locator;
    readonly emailInput: Locator;
    readonly genderMaleRadio: Locator;
    readonly genderFemaleRadio: Locator;
    readonly genderOtherRadio: Locator;
    readonly directTankerCheckbox: Locator;
    readonly milkTypeCheckboxes: Locator;

    // Address Details
    readonly stateDropdown: Locator;
    readonly districtDropdown: Locator;
    readonly talukaDropdown: Locator;
    readonly villageDropdown: Locator;
    readonly addressInput: Locator;

    // Procurement Details
    readonly rateCardGroupDropdown: Locator;
    readonly overrateCardGroupDropdown: Locator;
    readonly routeDropdown: Locator;
    readonly accountCodeInputs: Locator;

    // Bank Details
    readonly bankDropdown: Locator;
    readonly accountHolderInput: Locator;
    readonly accountTypeDropdown: Locator;
    readonly accountNumberInput: Locator;
    readonly ifscCodeInput: Locator;
    readonly branchNameInput: Locator;

    // Additional Details
    readonly panInput: Locator;
    readonly aadharInput: Locator;
    readonly nddbFarmerIdInput: Locator;
    readonly agriStackIdInput: Locator;

    readonly submitButton: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;
        this.addFarmerButton = page.locator('button, a').filter({ hasText: /Add Farmer/i }).first();

        // Basic Details
        this.orgDropdown = page.locator('mat-select[formcontrolname="organizationId"]').first();
        this.unitDropdown = page.locator('mat-select[formcontrolname="unitId"]').first();
        this.nameEnglishInput = page.locator('input[formcontrolname="customerName"]').first();
        this.nameRegionalInput = page.locator('input[formcontrolname="regionalName"]').first();

        this.categoryIndividualRadio = page.getByLabel(/Individual/i).first();

        this.contactInput = page.locator('input[formcontrolname="mobileNo"]').first();
        this.emailInput = page.locator('input[formcontrolname="emailId"]').first();

        this.genderMaleRadio = page.getByLabel(/Male/i).first();
        this.genderFemaleRadio = page.getByLabel(/Female/i).first();
        this.genderOtherRadio = page.getByLabel(/Other/i).first();

        this.directTankerCheckbox = page.locator('mat-checkbox[formcontrolname="isDirectTanker"]').or(page.locator('mat-checkbox:has-text("Direct Tanker")')).first();
        this.milkTypeCheckboxes = page.locator('mat-checkbox, .mat-mdc-checkbox');

        // Address - Geographic dropdowns often don't have formcontrolname on the mat-select itself
        const matFormField = (label: string | RegExp) => page.locator('mat-form-field').filter({ hasText: label });
        this.stateDropdown = matFormField(/Select State/i).locator('mat-select').first();
        this.districtDropdown = matFormField(/Select District/i).locator('mat-select').first();
        this.talukaDropdown = matFormField(/Select Taluka/i).locator('mat-select').first();
        this.villageDropdown = matFormField(/Search Town\/Village/i).locator('mat-select').first();
        this.addressInput = page.locator('textarea[formcontrolname="addressDetails"]').first();

        this.rateCardGroupDropdown = page.locator('mat-select[formcontrolname="customerGroupId"]').or(matFormField(/Purchase Ratecard Group/i).locator('mat-select')).first();
        this.overrateCardGroupDropdown = page.locator('mat-select[formcontrolname="overrateCardGroupId"]').or(matFormField(/Overrate Card Group/i).locator('mat-select')).first();
        this.routeDropdown = page.locator('mat-select[formcontrolname="routeId"]').or(matFormField(/Route Name/i).locator('mat-select')).first();

        // Account Codes in table
        this.accountCodeInputs = page.locator('mat-table tr input[formcontrolname="accountCode"], .mat-mdc-table tr input[formcontrolname="accountCode"], [formcontrolname="accountCode"]');

        // Bank
        this.bankDropdown = page.locator('mat-select[formcontrolname="bankId"]').first();
        this.accountHolderInput = page.locator('input[formcontrolname="accountHolderName"]').first();
        this.accountTypeDropdown = page.locator('mat-select[formcontrolname="bankAccType"]').first();
        this.accountNumberInput = page.locator('input[formcontrolname="accountNo"]').first();
        this.ifscCodeInput = page.locator('input[formcontrolname="ifscCode"]').first();
        this.branchNameInput = page.locator('input[formcontrolname="branchName"]').first();

        // Additional
        this.panInput = page.locator('input[formcontrolname="panNo"]').first();
        this.aadharInput = page.locator('input[formcontrolname="aadharNo"]').first();
        this.nddbFarmerIdInput = page.locator('input[formcontrolname="nddbFarmerID"]').first();
        this.agriStackIdInput = page.locator('input[formcontrolname="agriStackID"]').first();

        this.submitButton = page.getByRole('button', { name: /Update|Submit|Save/i });
        this.successMessage = page.locator('.mat-mdc-snack-bar-container, .toast-message, snack-bar-container').last();
    }

    async waitForPageLoad() {
        console.log('Current URL:', this.page.url());
        await this.page.waitForLoadState('networkidle');
        await this.addFarmerButton.waitFor({ state: 'visible', timeout: 30000 });
        console.log('Add Farmer button is visible.');
    }

    async clickAddFarmer() {
        await this.addFarmerButton.click();
        await this.nameEnglishInput.waitFor({ state: 'visible', timeout: 15000 });
        await this.page.waitForTimeout(1000);
    }

    private async selectMatDropdown(dropdown: Locator, optionText: string | '__first__') {
        console.log(`Selecting dropdown: ${optionText}`);
        await dropdown.scrollIntoViewIfNeeded();
        await dropdown.waitFor({ state: 'visible', timeout: 10000 });

        // Ensure it's not disabled
        await this.page.waitForFunction(selector => {
            const el = document.querySelector(selector);
            return el && !el.hasAttribute('disabled') && !el.classList.contains('mat-select-disabled');
        }, await (dropdown as any)._selector || '.mat-select', { timeout: 10000 }).catch(() => { });

        await dropdown.focus();
        await dropdown.click({ force: true });

        // Wait for the Material overlay container to appear
        const overlaySelector = '.cdk-overlay-container';
        const optionSelector = 'mat-option, mat-mdc-option, [role="option"]';

        try {
            await this.page.locator(overlaySelector).locator(optionSelector).first().waitFor({ state: 'visible', timeout: 5000 });
        } catch (e) {
            console.log('Standard click failed, using dispatchEvent...');
            await dropdown.dispatchEvent('click');
            await this.page.locator(overlaySelector).locator(optionSelector).first().waitFor({ state: 'visible', timeout: 10000 });
        }

        await this.page.waitForTimeout(1000);

        let targetOption: Locator;
        if (optionText === '__first__') {
            let allOptions = this.page.locator(overlaySelector).locator(optionSelector);
            let count = await allOptions.count();

            // Retry logic if no options or only placeholder is found
            let retries = 0;
            let foundNonPlaceholder = false;

            while (retries < 3 && !foundNonPlaceholder) {
                allOptions = this.page.locator(overlaySelector).locator(optionSelector);
                count = await allOptions.count();

                if (count > 0) {
                    for (let i = 0; i < count; i++) {
                        const text = await allOptions.nth(i).innerText();
                        if (!text.toLowerCase().includes('select') && text.trim() !== '') {
                            targetOption = allOptions.nth(i);
                            console.log(`Picked non-placeholder option: ${text}`);
                            foundNonPlaceholder = true;
                            break;
                        }
                    }
                }

                if (!foundNonPlaceholder) {
                    console.log(`Only placeholders or no options found. Retrying... (${retries + 1}/3)`);
                    await this.page.keyboard.press('Escape'); // Close dropdown
                    await this.page.waitForTimeout(1500); // Wait for API
                    await dropdown.click({ force: true }); // Reopen
                    await this.page.waitForTimeout(1000);
                    retries++;
                }
            }

            if (!foundNonPlaceholder) {
                if (count > 0) {
                    targetOption = allOptions.first();
                    console.log(`No non-placeholder found after retries, picked first: ${await targetOption.innerText()}`);
                } else {
                    throw new Error('No options found in dropdown overlay after retries');
                }
            }
        } else {
            console.log(`Searching for option: ${optionText}`);
            targetOption = this.page.locator(overlaySelector).locator(optionSelector).filter({ hasText: new RegExp(optionText, 'i') }).first();
        }

        if (targetOption) {
            await targetOption.click();
        }


        await this.page.waitForTimeout(1500); // Wait for the dropdown to close and any dependencies to start loading
        await this.page.waitForLoadState('networkidle');
    }

    async fillFarmerForm(details: FarmerDetails) {
        // Basic
        await this.selectMatDropdown(this.orgDropdown, details.orgName);
        await this.page.waitForTimeout(500); // Reduced as requested
        await this.selectMatDropdown(this.unitDropdown, details.unitName);

        console.log('Filling Name in English:', details.nameInEnglish);
        await this.nameEnglishInput.scrollIntoViewIfNeeded();
        await this.nameEnglishInput.fill(details.nameInEnglish);

        if (details.nameInRegional) {
            await this.nameRegionalInput.fill(details.nameInRegional);
        }

        console.log('Setting Category: Individual');
        await this.categoryIndividualRadio.click({ force: true });

        await this.contactInput.fill(details.contactNumber);
        if (details.email) {
            await this.emailInput.fill(details.email);
        }

        console.log('Setting Gender:', details.gender);
        if (details.gender === 'Male') await this.genderMaleRadio.click({ force: true });
        else if (details.gender === 'Female') await this.genderFemaleRadio.click({ force: true });
        else await this.genderOtherRadio.click({ force: true });

        if (details.directTankerPurchase) {
            await this.directTankerCheckbox.click({ force: true });
        }

        // Address
        console.log(`Selecting State: ${details.state || 'Maharashtra'}`);
        await this.selectMatDropdown(this.stateDropdown, details.state || 'Maharashtra');

        console.log(`Selecting District: ${details.district || '__first__'}`);
        await this.selectMatDropdown(this.districtDropdown, details.district || '__first__');

        console.log(`Selecting Taluka: ${details.taluka || '__first__'}`);
        await this.selectMatDropdown(this.talukaDropdown, details.taluka || '__first__');

        console.log(`Selecting Village: ${details.village || '__first__'}`);
        await this.selectMatDropdown(this.villageDropdown, details.village || '__first__');

        if (details.address) {
            console.log('Filling Address text area:', details.address);
            await this.addressInput.scrollIntoViewIfNeeded();
            await this.addressInput.click({ force: true });
            await this.addressInput.focus();
            await this.page.keyboard.press('Control+A');
            await this.page.keyboard.press('Backspace');
            await this.addressInput.fill(details.address);
            await this.addressInput.press('Tab');
            await this.page.waitForTimeout(500);
        }

        // Procurement
        console.log('Selecting Purchase Ratecard Group');
        await this.selectMatDropdown(this.rateCardGroupDropdown, details.rateCardGroup);

        console.log('Selecting Route Name');
        await this.selectMatDropdown(this.routeDropdown, details.route);

        await this.page.waitForTimeout(1500);

        // Overrate Card Group
        if (await this.overrateCardGroupDropdown.isVisible()) {
            console.log('Selecting Overrate Card Group');
            await this.selectMatDropdown(this.overrateCardGroupDropdown, '__first__');
            await this.page.waitForTimeout(1500);
        }

        // Wait for table to populate
        console.log('Waiting for Milk Type checkboxes to appear...');
        await this.page.waitForTimeout(3000);

        const milkTypes = ['Buffalo', 'Cow', 'Kovale Dudh', 'Mix Milk'];
        for (const mt of milkTypes) {
            // Use getByLabel or getByText for mat-checkbox
            const cb = this.page.getByLabel(mt).or(this.page.locator('mat-checkbox, .mat-mdc-checkbox').filter({ hasText: mt })).first();

            if (await cb.isVisible()) {
                console.log(`Found checkbox for: ${mt}`);
                const isChecked = await cb.getAttribute('class').then(cls => cls?.includes('checked') || cls?.includes('selected'));
                if (!isChecked) {
                    console.log(`Checking milk type: ${mt}`);
                    await cb.click({ force: true });
                    await this.page.waitForTimeout(1000);
                }

                // Try to fill Account Code for this row
                // Based on standard Angular Material tables, the input is often in the same row or nearby
                const input = this.page.locator('input[formcontrolname="accountCode"]').nth(milkTypes.indexOf(mt));
                if (await input.isVisible() && await input.isEnabled()) {
                    console.log(`Filling Account Code for ${mt}`);
                    await input.fill('4583');
                }
            } else {
                console.log(`Checkbox NOT visible for: ${mt}`);
            }
        }

        // Bank
        await this.selectMatDropdown(this.bankDropdown, details.bankName);

        await this.accountHolderInput.scrollIntoViewIfNeeded();
        await this.accountHolderInput.click({ force: true });
        await this.accountHolderInput.fill(details.accountHolderName);

        await this.selectMatDropdown(this.accountTypeDropdown, details.accountType);

        await this.accountNumberInput.fill(details.accountNumber);

        await this.ifscCodeInput.fill(details.ifscCode);
        await this.ifscCodeInput.press('Tab'); // Trigger branch search
        await this.page.waitForTimeout(2000);

        if (await this.branchNameInput.inputValue() === '') {
            await this.branchNameInput.fill(details.branchName);
        }

        // Additional
        if (details.panNo) {
            console.log('Filling PAN:', details.panNo);
            await this.panInput.fill(details.panNo);
        }
        if (details.aadharNo) {
            console.log('Filling Aadhar:', details.aadharNo);
            await this.aadharInput.fill(details.aadharNo);
        }
        if (details.nddbFarmerID) {
            console.log('Filling NDDB Farmer ID:', details.nddbFarmerID);
            await this.nddbFarmerIdInput.fill(details.nddbFarmerID);
        }
        if (details.agriStackID) {
            console.log('Filling Agri Stack ID:', details.agriStackID);
            await this.agriStackIdInput.fill(details.agriStackID);
        }
    }

    async clickSubmit() {
        await this.submitButton.click();
        await this.page.waitForLoadState('networkidle');
    }

    async verifySuccess() {
        await this.successMessage.waitFor({ state: 'visible', timeout: 15000 });
        const text = await this.successMessage.innerText();
        console.log('Result:', text);
        expect(text.toLowerCase()).toMatch(/(success|saved|created|updated)/);
    }
}
