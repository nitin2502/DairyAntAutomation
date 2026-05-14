import { Page, Locator, expect } from '@playwright/test';

export interface CustomerDetails {
    orgName: string;
    unitName: string;
    nameInEnglish: string;
    nameInRegional?: string;
    category: 'Individual' | 'Company';
    contactNumber: string;
    email?: string;
    isBulk?: boolean;
    billType: 'Prepaid' | 'Postpaid';

    // Address
    state?: string;
    district?: string;
    taluka?: string;
    village?: string;
    address?: string;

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
}

export class CustomerRegistrationPage {
    readonly page: Page;
    readonly addCustomerButton: Locator;

    // Basic Details
    readonly orgDropdown: Locator;
    readonly unitDropdown: Locator;
    readonly nameEnglishInput: Locator;
    readonly nameRegionalInput: Locator;
    readonly categoryIndividualRadio: Locator;
    readonly categoryCompanyRadio: Locator;
    readonly contactInput: Locator;
    readonly emailInput: Locator;
    readonly bulkCheckbox: Locator;
    readonly billTypePrepaidRadio: Locator;
    readonly billTypePostpaidRadio: Locator;

    // Address Details
    readonly stateDropdown: Locator;
    readonly districtDropdown: Locator;
    readonly talukaDropdown: Locator;
    readonly villageDropdown: Locator;
    readonly addressInput: Locator;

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

    readonly submitButton: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;
        this.addCustomerButton = page.locator('button, a').filter({ hasText: /Add Customer/i }).first();

        // Basic Details
        this.orgDropdown = page.locator('mat-select[formcontrolname="organizationId"]').first();
        this.unitDropdown = page.locator('mat-select[formcontrolname="unitId"]').first();
        this.nameEnglishInput = page.locator('input[formcontrolname="customerName"]').first();
        this.nameRegionalInput = page.locator('input[formcontrolname="regionalName"]').first();

        this.categoryIndividualRadio = page.getByLabel(/Individual/i).first();
        this.categoryCompanyRadio = page.getByLabel(/Company/i).first();

        this.contactInput = page.locator('input[formcontrolname="mobileNo"]').first();
        this.emailInput = page.locator('input[formcontrolname="emailId"]').first();

        this.bulkCheckbox = page.locator('mat-checkbox:has-text("Is The Milk Being Sold In Bulk")').or(page.locator('mat-checkbox[formcontrolname="isSubmitedToBulk"]')).first();
        
        this.billTypePrepaidRadio = page.getByLabel(/Prepaid/i).first();
        this.billTypePostpaidRadio = page.getByLabel(/Postpaid/i).first();

        // Address
        const matFormField = (label: string | RegExp) => page.locator('mat-form-field').filter({ hasText: label });
        this.stateDropdown = matFormField(/Select State/i).locator('mat-select').first();
        this.districtDropdown = matFormField(/Select District/i).locator('mat-select').first();
        this.talukaDropdown = matFormField(/Select Taluka/i).locator('mat-select').first();
        this.villageDropdown = matFormField(/Search Town\/Village/i).locator('mat-select').first();
        this.addressInput = page.locator('textarea[formcontrolname="addressDetails"]').first();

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

        this.submitButton = page.getByRole('button', { name: /Submit|Save|Update/i });
        this.successMessage = page.locator('.mat-mdc-snack-bar-container, .toast-message, snack-bar-container').last();
    }

    async waitForPageLoad() {
        console.log('Current URL:', this.page.url());
        await this.page.waitForLoadState('networkidle');
        await this.addCustomerButton.waitFor({ state: 'visible', timeout: 30000 });
    }

    async clickAddCustomer() {
        await this.addCustomerButton.click();
        await this.nameEnglishInput.waitFor({ state: 'visible', timeout: 15000 });
        await this.page.waitForTimeout(1000);
    }

    private async selectMatDropdown(dropdown: Locator, optionText: string | '__first__') {
        console.log(`Selecting dropdown option: ${optionText}`);
        await dropdown.scrollIntoViewIfNeeded();
        await dropdown.click({ force: true });

        const overlaySelector = '.cdk-overlay-container';
        const optionSelector = 'mat-option, mat-mdc-option, [role="option"]';

        await this.page.locator(overlaySelector).locator(optionSelector).first().waitFor({ state: 'visible', timeout: 10000 });
        
        // Wait for options to be populated and avoid placeholders
        await this.page.waitForFunction((params) => {
            const options = document.querySelectorAll(params.selector);
            if (options.length === 0) return false;
            if (params.optionText === '__first__') {
                return Array.from(options).some(opt => {
                    const text = (opt as HTMLElement).innerText.toLowerCase();
                    return !text.includes('select') && text.trim() !== '';
                });
            }
            return true;
        }, { selector: `${overlaySelector} ${optionSelector}`, optionText }, { timeout: 5000 }).catch(() => {});

        const optionsLocator = this.page.locator(overlaySelector).locator(optionSelector);
        let targetOption: Locator;

        if (optionText === '__first__') {
            const count = await optionsLocator.count();
            for (let i = 0; i < count; i++) {
                const text = await optionsLocator.nth(i).innerText();
                if (!text.toLowerCase().includes('select') && text.trim() !== '') {
                    targetOption = optionsLocator.nth(i);
                    break;
                }
            }
            if (!targetOption) targetOption = optionsLocator.first();
        } else {
            targetOption = optionsLocator.filter({ hasText: new RegExp(optionText, 'i') }).first();
        }

        await targetOption.scrollIntoViewIfNeeded();
        await targetOption.click();
        await this.page.waitForTimeout(1000);
    }

    async fillCustomerForm(details: CustomerDetails) {
        // Basic
        await this.selectMatDropdown(this.orgDropdown, details.orgName);
        await this.selectMatDropdown(this.unitDropdown, details.unitName);

        await this.nameEnglishInput.fill(details.nameInEnglish);
        if (details.nameInRegional) {
            await this.nameRegionalInput.fill(details.nameInRegional);
        }

        if (details.category === 'Individual') {
            await this.categoryIndividualRadio.click({ force: true });
        } else {
            await this.categoryCompanyRadio.click({ force: true });
        }

        await this.contactInput.fill(details.contactNumber);
        if (details.email) {
            await this.emailInput.fill(details.email);
        }

        if (details.isBulk) {
            console.log('Checking Bulk Sales checkbox...');
            await this.bulkCheckbox.waitFor({ state: 'visible', timeout: 5000 }).catch(() => console.log('Bulk checkbox not visible, skipping...'));
            if (await this.bulkCheckbox.isVisible()) {
                await this.bulkCheckbox.click({ force: true });
            }
        }

        if (details.billType === 'Prepaid') {
            await this.billTypePrepaidRadio.click({ force: true });
        } else {
            await this.billTypePostpaidRadio.click({ force: true });
        }

        // Address
        await this.selectMatDropdown(this.stateDropdown, details.state || 'Maharashtra');
        await this.selectMatDropdown(this.districtDropdown, details.district || '__first__');
        await this.selectMatDropdown(this.talukaDropdown, details.taluka || '__first__');
        await this.selectMatDropdown(this.villageDropdown, details.village || '__first__');

        if (details.address) {
            await this.addressInput.fill(details.address);
        }

        // Bank
        await this.selectMatDropdown(this.bankDropdown, details.bankName);
        await this.accountHolderInput.fill(details.accountHolderName);
        await this.selectMatDropdown(this.accountTypeDropdown, details.accountType);
        await this.accountNumberInput.fill(details.accountNumber);
        await this.ifscCodeInput.fill(details.ifscCode);
        await this.ifscCodeInput.press('Tab');
        await this.page.waitForTimeout(2000);

        if (await this.branchNameInput.inputValue() === '') {
            await this.branchNameInput.fill(details.branchName);
        }

        // Additional
        if (details.panNo) {
            await this.panInput.fill(details.panNo);
        }
        if (details.aadharNo) {
            await this.aadharInput.fill(details.aadharNo);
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
        expect(text.toLowerCase()).toMatch(/(success|saved|created|updated|submitted)/);
    }
}
