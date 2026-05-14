import { Page, Locator, expect } from '@playwright/test';

export interface MilkCollectionDetails {
    orgName: string;
    unitName: string;
    date?: string;
    shift: string;
    accountNo: string;
    milkType: 'Buffalo' | 'Cow' | 'Kovale Dudh' | 'Mix Milk';
    quantity: string;
    fat?: string;
    clr?: string;
}

export class FarmerMilkCollectionPage {
    readonly page: Page;
    readonly addCollectionButton: Locator;

    // Form Fields
    readonly orgDropdown: Locator;
    readonly unitDropdown: Locator;
    readonly dateInput: Locator;
    readonly shiftDropdown: Locator;
    readonly accountNoInput: Locator;
    readonly searchAccountButton: Locator;

    // Read-only/Display fields
    readonly farmerNameDisplay: Locator;
    readonly routeDisplay: Locator;


    // Milk Type Radio Buttons
    readonly buffaloRadio: Locator;
    readonly cowRadio: Locator;
    readonly kovaleDudhRadio: Locator;
    readonly mixMilkRadio: Locator;

    // Numeric Inputs
    readonly quantityInput: Locator;
    readonly fatInput: Locator;
    readonly clrInput: Locator;
    readonly snfInput: Locator;
    readonly rateDisplay: Locator;
    readonly amountDisplay: Locator;

    readonly submitButton: Locator;
    readonly clearButton: Locator;
    readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;
        this.addCollectionButton = page.locator('button, a').filter({ hasText: /Add Collection/i }).first();

        // Form Fields
        this.orgDropdown = page.locator('mat-select[formcontrolname="organizationId"]').first();
        this.unitDropdown = page.locator('mat-select[formcontrolname="unitId"]').first();
        this.dateInput = page.locator('input[formcontrolname="collectionDate"]').first();
        this.shiftDropdown = page.locator('mat-select[formcontrolname="shiftId"]').first();
        this.accountNoInput = page.locator('input[formcontrolname="customerAccountNo"], input[placeholder*="Account"], #AccountNo').first();
        this.searchAccountButton = page.locator('[mattooltip="View List" i], [title="View List" i]').first();

        // Display fields
        this.farmerNameDisplay = page.locator('.farmer-name-display, [formcontrolname="customerName"]').first();
        this.routeDisplay = page.locator('[formcontrolname="routeName"]').first();

        // Milk Type
        this.buffaloRadio = page.getByLabel(/Buffalo/i).first();
        this.cowRadio = page.getByLabel(/Cow/i).first();
        this.kovaleDudhRadio = page.getByLabel(/Kovale Dudh/i).first();
        this.mixMilkRadio = page.getByLabel(/Mix Milk/i).first();

        // Numeric
        this.quantityInput = page.locator('input[formcontrolname="quantity"]').first();
        this.fatInput = page.locator('input[formcontrolname="fat"]').first();
        this.clrInput = page.locator('input[formcontrolname="degree"]').first();
        this.snfInput = page.locator('input[formcontrolname="snf"]').first();

        this.rateDisplay = page.locator('[formcontrolname="rate"]').first();
        this.amountDisplay = page.locator('[formcontrolname="totalAmount"]').first();

        this.submitButton = page.getByRole('button', { name: /Submit/i });
        this.clearButton = page.getByRole('button', { name: /Clear/i });
        this.successMessage = page.locator('.mat-mdc-snack-bar-container, .toast-message, snack-bar-container').last();
    }

    async waitForPageLoad() {
        await this.page.waitForLoadState('networkidle');
        await this.addCollectionButton.waitFor({ state: 'visible', timeout: 30000 });
    }

    async clickAddCollection() {
        await this.addCollectionButton.click();
        await this.orgDropdown.waitFor({ state: 'visible', timeout: 15000 });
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

        await this.page.waitForTimeout(500); // Wait for the dropdown to close and any dependencies to start loading
        // Removed networkidle wait to drastically speed up collection
    }

    async fillCollectionForm(details: MilkCollectionDetails): Promise<string> {
        await this.selectMatDropdown(this.orgDropdown, details.orgName);
        await this.selectMatDropdown(this.unitDropdown, details.unitName);

        if (details.date) {
            await this.dateInput.fill(details.date);
        }

        await this.selectMatDropdown(this.shiftDropdown, details.shift);

        let selectedAccountNo = details.accountNo;
        
        console.log('Opening Account Search Modal...');
        await this.searchAccountButton.scrollIntoViewIfNeeded();
        await this.searchAccountButton.click({ force: true });

        const modal = this.page.locator('mat-dialog-container, .modal-content, .cdk-overlay-pane').last();
        await modal.waitFor({ state: 'visible', timeout: 5000 });

        if (!selectedAccountNo) {
            console.log('No account number provided. Selecting a random account from the list...');
            
            await this.page.waitForFunction(
                () => {
                    const rows = document.querySelectorAll('mat-row, tbody tr, tr:has(td)');
                    return Array.from(rows).some(row => {
                        const cells = row.querySelectorAll('td');
                        return cells.length > 1 && cells[1].innerText.trim() !== '' && cells[1].innerText.trim() !== '-';
                    });
                },
                { timeout: 10000 }
            ).catch(() => console.log('Timed out waiting for valid account numbers in modal.'));

            await this.page.waitForTimeout(1000); // Wait for modal rows to fully load
            const allRows = modal.locator('mat-row, tbody tr, tr:has(td)');
            const count = await allRows.count();
            
            const validIndices = [];
            for (let i = 0; i < count; i++) {
                const text = (await allRows.nth(i).locator('td').nth(1).innerText().catch(() => '')).trim();
                if (text && text !== '-') {
                    validIndices.push(i);
                }
            }

            if (validIndices.length === 0) throw new Error('No valid accounts found in the modal list');
            const randomIndex = validIndices[Math.floor(Math.random() * validIndices.length)];
            const rowLocator = allRows.nth(randomIndex);
            selectedAccountNo = (await rowLocator.locator('td').nth(1).innerText()).trim();
            console.log(`Randomly selected Account No: ${selectedAccountNo}`);
            
            const actionBtn = rowLocator.locator('td:last-child button, .mat-column-Action button, button').first();
            await actionBtn.waitFor({ state: 'visible', timeout: 5000 });
            await actionBtn.click();
        } else {
            console.log(`Selecting specific Account No from modal: ${selectedAccountNo}`);
            
            // Search for it using the modal's search input if available
            const modalSearchInput = modal.locator('input[placeholder*="Search"], input[type="text"]').first();
            if (await modalSearchInput.isVisible().catch(() => false)) {
                await modalSearchInput.fill(selectedAccountNo);
                await this.page.waitForTimeout(1500); // Wait for the table to filter!
            }
            
            // Now find the row that contains the exact account number in the second TD
            const rows = modal.locator('mat-row, tbody tr, tr:has(td)');
            const count = await rows.count();
            let foundIndex = -1;
            for(let i = 0; i < count; i++) {
                 const text = await rows.nth(i).locator('td').nth(1).innerText().catch(() => '');
                 if(text.trim() === selectedAccountNo) {
                     foundIndex = i;
                     break;
                 }
            }
            
            let rowLocator;
            if (foundIndex !== -1) {
                rowLocator = rows.nth(foundIndex);
            } else {
                // Fallback to fuzzy match
                rowLocator = modal.locator('mat-row, tbody tr, tr:has(td)').filter({ hasText: selectedAccountNo }).first();
            }
            
            const actionBtn = rowLocator.locator('td:last-child button, .mat-column-Action button, button').first();
            await actionBtn.waitFor({ state: 'visible', timeout: 5000 });
            await actionBtn.click();
        }
        
        await modal.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
        
        // CRITICAL WAIT: Must wait for the Account API to fetch farmer details and update the UI (Rate Card, Note ranges, etc)
        await this.page.waitForTimeout(2000);

        console.log('Waiting for form to become interactive...');
        await this.quantityInput.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});

        // Select Milk Type
        console.log(`Entering Milk Type: ${details.milkType}`);
        if (details.milkType === 'Buffalo') await this.buffaloRadio.click({ force: true });
        else if (details.milkType === 'Cow') await this.cowRadio.click({ force: true });
        else if (details.milkType === 'Kovale Dudh') await this.kovaleDudhRadio.click({ force: true });
        else if (details.milkType === 'Mix Milk') await this.mixMilkRadio.click({ force: true });

        console.log(`Entering Quantity: ${details.quantity}`);
        await this.quantityInput.scrollIntoViewIfNeeded();
        await this.quantityInput.fill(details.quantity, { force: true });

        // Dynamically fetch valid ranges from Note if fat/clr are not provided
        let finalFat = details.fat;
        let finalClr = details.clr;

        if (!finalFat || !finalClr) {
            let minFat = 3.0, maxFat = 6.0;
            let minSnf = 7.0, maxSnf = 9.0;

            try {
                // Wait briefly for note to appear after selecting account and milk type
                await this.page.waitForTimeout(1000);
                const pageText = await this.page.locator('body').innerText();
                
                const fatMatch = pageText.match(/FAT should between\s*(\d+(\.\d+)?)\s*-\s*(\d+(\.\d+)?)/i);
                if (fatMatch) {
                    minFat = parseFloat(fatMatch[1]);
                    maxFat = parseFloat(fatMatch[3]);
                }
                
                const snfMatch = pageText.match(/SNF should between\s*(\d+(\.\d+)?)\s*-\s*(\d+(\.\d+)?)/i);
                if (snfMatch) {
                    minSnf = parseFloat(snfMatch[1]);
                    maxSnf = parseFloat(snfMatch[3]);
                }
                console.log(`Parsed ranges from Note - FAT: ${minFat}-${maxFat}, SNF: ${minSnf}-${maxSnf}`);
            } catch (e) {
                console.log('Could not find or parse Note for ranges, using default bounds (FAT: 3-6, SNF: 7-9).');
            }

            // Generate random FAT within the bounds (with 1 decimal place)
            const calculatedFat = (Math.random() * ((maxFat - 0.1) - (minFat + 0.1)) + (minFat + 0.1)).toFixed(1);
            
            // Generate random SNF within the bounds (with 1 decimal place)
            const calculatedSnf = (Math.random() * ((maxSnf - 0.1) - (minSnf + 0.1)) + (minSnf + 0.1)).toFixed(1);
            
            // Calculate CLR from FAT and SNF
            // SNF = (CLR / 4) + (FAT * 0.2) + 0.14 -> CLR = (SNF - FAT*0.2 - 0.14) * 4
            const calculatedClr = Math.round((parseFloat(calculatedSnf) - parseFloat(calculatedFat) * 0.2 - 0.14) * 4).toString();

            finalFat = finalFat || calculatedFat;
            finalClr = finalClr || calculatedClr;
            (details as any).snf = calculatedSnf; // Store it so we can use it below
        }

        console.log(`Entering Fat: ${finalFat}`);
        await this.fatInput.scrollIntoViewIfNeeded();
        await this.fatInput.fill(finalFat, { force: true });
        await this.fatInput.press('Tab');

        console.log(`Entering CLR: ${finalClr}`);
        await this.clrInput.scrollIntoViewIfNeeded();
        await this.clrInput.fill(finalClr, { force: true });
        await this.clrInput.press('Tab');
        
        if ((details as any).snf) {
            console.log(`Entering SNF: ${(details as any).snf}`);
            await this.snfInput.scrollIntoViewIfNeeded();
            await this.snfInput.fill((details as any).snf, { force: true });
            await this.snfInput.press('Tab');
        }

        await this.page.waitForTimeout(500); // Quick wait for Rate API
        
        return selectedAccountNo;
    }

    async clickSubmit() {
        console.log('Clicking Submit button...');
        await this.submitButton.click();
        
        console.log('Checking for confirmation/alert popups...');
        // Rapidly check for any 'Yes', 'OK', or 'Accept' buttons that appear after clicking submit
        // Loop to handle multiple consecutive popups if necessary
        for (let i = 0; i < 4; i++) {
            try {
                const popupBtn = this.page.getByRole('button', { name: /^(Yes|OK|Accept|Confirm)$/i }).first();
                await popupBtn.waitFor({ state: 'visible', timeout: 1500 });
                console.log(`Popup observed. Accepting it as Yes.`);
                await popupBtn.click({ force: true });
                await this.page.waitForTimeout(500); // wait a brief moment for the popup to disappear or next to appear
            } catch(e) {
                // No more popups appeared, break the loop
                break;
            }
        }
    }

    async verifySuccess() {
        console.log('Waiting for success message...');
        try {
            // Reduced timeout from 15s to 4s to speed up execution if it fails
            await this.successMessage.waitFor({ state: 'visible', timeout: 4000 });
        } catch (error) {
            console.log('Timeout waiting for success message. Taking failure screenshot...');
            await this.page.screenshot({ path: 'submission-failure.png', fullPage: true });
            throw error;
        }
        const text = await this.successMessage.innerText();
        console.log('Result:', text);
        expect(text.toLowerCase()).toMatch(/(success|saved|created|updated|added|duplicate)/);
    }
}
