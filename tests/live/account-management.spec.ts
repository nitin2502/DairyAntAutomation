import { test, expect } from '@playwright/test';
import { AccountManagementPage } from '../../pages/AccountManagementPage';
import * as path from 'path';
import * as xlsx from 'xlsx';
import * as fs from 'fs';

// Helper to read Excel data if available
function readTestData() {
    const filePath = path.join(__dirname, '..', '..', 'Advance Payment.xlsx');
    if (fs.existsSync(filePath)) {
        const workbook = xlsx.readFile(filePath);
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rawData = xlsx.utils.sheet_to_json(sheet);
        
        return rawData.map((row: any) => {
            let dateStr = row['Date'];
            if (typeof dateStr === 'number') {
                const dateObj = new Date((dateStr - 25569) * 86400 * 1000);
                dateStr = dateObj.toISOString().split('T')[0];
            }

            return {
                type: 'Payment', 
                organization: row['Select Organization Name']?.trim() || row['Select organization Name']?.trim() || row['Select organization name ']?.trim(),
                unit: row['Select Unit Name']?.trim() || row['Unit Name']?.trim(),
                date: dateStr,
                debitLedger: row['Code']?.toString()?.trim() || row['Select Debit Ledger']?.toString()?.trim() || row['Select Debit ledger']?.toString()?.trim(),
                amount: row['Amount'],
                subVoucherTypeGrid: (row['Type of Advance ']?.trim() || row['Type of Advance']?.trim() || 'Billable Advance').replace(/Billbale/i, 'Billable'),
                paymentMode: row['Select Payment Mode']?.trim() || row['Payment Mode']?.trim() || 'NEFT/RTGS',
                favoringName: row['Select Favoring Name']?.trim() || row['Favoring Name']?.trim(),
                creditLedger: row['Select Credit Ledger (Bank/Petty Cash)']?.trim() || row['Credit Ledger']?.trim(),
                transactionNo: row['Transaction No./Cheque No./UTR No.']?.toString()?.trim() || row['Transaction No.']?.toString()?.trim(),
                narration: row['Narration']?.trim()
            };
        });
    }
    
    throw new Error('Test data file Advance Payment.xlsx not found!');
}

// Helper to select default dropdown option "Advance" and fill transaction details
async function fillTransactionDetailsCustom(page: any, accountMgmtPage: AccountManagementPage, data: any) {
    const status: any = {};
    
    // Select type
    if (data.type === 'Receipt') await accountMgmtPage.receiptRadio.click();
    else if (data.type === 'Contra') await accountMgmtPage.contraRadio.click();
    else if (data.type === 'Journal') await accountMgmtPage.journalRadio.click();
    else await accountMgmtPage.paymentRadio.click(); // Default to Payment

    // Fill basic details
    if (data.organization) {
        status.organization = await accountMgmtPage.selectDropdown(accountMgmtPage.organizationSelect, data.organization);
        await page.waitForTimeout(200); // Allow time for Unit API to respond
    }
    if (data.unit) {
        status.unit = await accountMgmtPage.selectDropdown(accountMgmtPage.unitSelect, data.unit);
        await page.waitForTimeout(200); // Allow time for dependent dropdowns to enable
    }

    // Select default Party Type as "Advance" since it's not in the Excel sheet
    const partyTypeSelect = page.locator('mat-form-field').filter({ hasText: /Select Party Type/i }).locator('mat-select').first();
    await accountMgmtPage.selectDropdown(partyTypeSelect, 'Advance');
    await page.waitForTimeout(300); // Allow time for Debit Ledger dropdown to load/enable

    if (data.date) { await accountMgmtPage.fillDate(accountMgmtPage.paymentDateInput, data.date); status.date = true; }

    // Add ledger entry
    if (data.debitLedger) status.debitLedger = await accountMgmtPage.searchAndSelectFirstResult(accountMgmtPage.debitLedgerSelect, data.debitLedger, 'Advance');
    if (data.amount) { await accountMgmtPage.amountInput.fill(data.amount.toString()); status.amount = true; }
    if (data.subVoucherTypeGrid) status.subVoucherTypeGrid = await accountMgmtPage.selectDropdown(accountMgmtPage.subVoucherTypeSelect, data.subVoucherTypeGrid);
    if (data.remark) { await accountMgmtPage.remarkInput.fill(data.remark); status.remark = true; }
    
    await accountMgmtPage.addLedgerBtn.click();
    await page.waitForTimeout(100); // Wait for the ledger grid to update and bottom section to be ready

    // Bottom details
    if (data.paymentMode) {
        const currentMode = await accountMgmtPage.paymentModeSelect.innerText().catch(() => '');
        const searchKey = data.paymentMode.split('/')[0].trim().toLowerCase();
        if (currentMode.toLowerCase().includes(searchKey)) {
            console.log(`Payment Mode is already set to ${currentMode}. Skipping selection.`);
            status.paymentMode = true;
        } else {
            status.paymentMode = await accountMgmtPage.selectDropdown(accountMgmtPage.paymentModeSelect, data.paymentMode);
        }
        await page.waitForTimeout(100); // Wait for Credit Ledger options to populate based on Payment Mode
    }

    if (data.creditLedger) {
        status.creditLedger = await accountMgmtPage.searchAndSelectFirstResult(accountMgmtPage.creditLedgerSelect, data.creditLedger);
    } else {
        // Select ICICI bank limited kopargaon by default
        status.creditLedger = await accountMgmtPage.searchAndSelectFirstResult(accountMgmtPage.creditLedgerSelect, 'ICICI BANK LIMITED - KOPARGAON(145205008552)');
    }

    if (data.favoringName) status.favoringName = await accountMgmtPage.selectDropdown(accountMgmtPage.favoringNameSelect, data.favoringName);
    if (data.transactionNo) { await accountMgmtPage.transactionNoInput.fill(data.transactionNo); status.transactionNo = true; }
    if (data.narration) { await accountMgmtPage.narrationInput.fill(data.narration); status.narration = true; }
    
    return status;
}

const reportsDir = path.join(__dirname, '..', '..', 'test-results', 'reports');

try {
    fs.mkdirSync(reportsDir, { recursive: true });
} catch (e) {}

test.describe('Account Management', () => {
    // Enable parallel execution for tests in this file
    test.describe.configure({ mode: 'parallel' });

    const testData: any[] = readTestData();
    const onlyFailed = process.env.ONLY_FAILED === 'true';

    testData.forEach((data, index) => {
        const reportPath = path.join(reportsDir, `report-${index}.json`);
        if (onlyFailed && fs.existsSync(reportPath)) {
            try {
                const existing = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
                if (existing.Status_Submission === 'Success') {
                    return; // Skip already successful case
                }
            } catch (e) {}
        }

        test(`Process record ${index + 1} for ${data.organization || 'Unknown'} - ${data.amount || 0}`, async ({ page }) => {
            const accountMgmtPage = new AccountManagementPage(page);
            await accountMgmtPage.navigate();
            await accountMgmtPage.clickAddEntry();
            
            const status = await fillTransactionDetailsCustom(page, accountMgmtPage, data);
            
            const isSubmitted = await accountMgmtPage.submit();
            if (!isSubmitted) {
                const screenshotPath = path.join(__dirname, '..', '..', 'screenshots', `fail_${(data.organization || 'unknown').replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.png`);
                await page.screenshot({ path: screenshotPath });
                console.log(`Submission failed. Screenshot saved to ${screenshotPath}`);
            } else {
                console.log(`Successfully submitted entry for ${data.organization}.`);
            }
            
            // Collect the results for the report
            const resultItem = {
                ...data,
                Status_Organization: status.organization ? 'Success' : 'Failed',
                Status_Unit: status.unit ? 'Success' : 'Failed',
                Status_DebitLedger: status.debitLedger ? 'Success' : 'Failed',
                Status_SubVoucherType: status.subVoucherTypeGrid ? 'Success' : 'Failed',
                Status_PaymentMode: status.paymentMode ? 'Success' : 'Failed',
                Status_CreditLedger: status.creditLedger ? 'Success' : 'Failed',
                Status_Submission: isSubmitted ? 'Success' : 'Failed'
            };

            // Write result item to reports directory
            const tempReportPath = path.join(reportsDir, `report-${index}.json`);
            fs.writeFileSync(tempReportPath, JSON.stringify(resultItem, null, 2));
        });
    });

    test.afterAll(async () => {
        // Read reports dir
        const files = fs.existsSync(reportsDir) ? fs.readdirSync(reportsDir).filter(f => f.endsWith('.json')) : [];
        if (files.length > 0) {
            const reportData: any[] = [];
            for (let i = 0; i < testData.length; i++) {
                const filePath = path.join(reportsDir, `report-${i}.json`);
                if (fs.existsSync(filePath)) {
                    reportData.push(JSON.parse(fs.readFileSync(filePath, 'utf8')));
                }
            }
            
            if (reportData.length > 0) {
                const newWb = xlsx.utils.book_new();
                const newWs = xlsx.utils.json_to_sheet(reportData);
                xlsx.utils.book_append_sheet(newWb, newWs, "Validation Report");
                const reportPath = path.join(__dirname, '..', '..', 'Validation_Report.xlsx');
                xlsx.writeFile(newWb, reportPath);
                
                let successfulCount = 0;
                for (const r of reportData) {
                    if (r.Status_Submission === 'Success') {
                        successfulCount++;
                    }
                }
                console.log(`\n=========================================`);
                console.log(`Validation report saved to: ${reportPath}`);
                console.log(`TOTAL RECORDS PROCESSED: ${reportData.length}`);
                console.log(`SUCCESSFUL RECORDS: ${successfulCount}`);
                console.log(`FAILED RECORDS: ${reportData.length - successfulCount}`);
                console.log(`=========================================\n`);
            }
        }
    });
});
