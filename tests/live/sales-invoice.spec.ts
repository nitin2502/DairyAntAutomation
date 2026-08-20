import { test, expect } from '@playwright/test';
import { SalesInvoicePage } from '../../pages/SalesInvoicePage';
import * as path from 'path';
import * as xlsx from 'xlsx';
import * as fs from 'fs';

function getCaseInsensitiveValue(row: any, ...possibleKeys: string[]): any {
    const keys = Object.keys(row);
    for (const key of possibleKeys) {
        const cleanTarget = key.replace(/\s+/g, ' ').trim().toLowerCase();
        for (const k of keys) {
            const cleanKey = k.replace(/\s+/g, ' ').trim().toLowerCase();
            if (cleanKey === cleanTarget && row[k] !== undefined && row[k] !== null && row[k] !== '') {
                return typeof row[k] === 'string' ? row[k].trim() : row[k];
            }
        }
    }
    return undefined;
}

// Helper to read Excel data from 'Sale & Advance Payment.xlsx' or fallback files
function readSalesTestData() {
    let filePath = path.join(__dirname, '..', '..', 'Sale & Advance Payment.xlsx');
    if (!fs.existsSync(filePath)) {
        filePath = path.join(__dirname, '..', '..', 'Advance Payment.xlsx');
    }

    if (!fs.existsSync(filePath)) {
        throw new Error('Test data file (Sale & Advance Payment.xlsx or Advance Payment.xlsx) not found!');
    }

    const workbook = xlsx.readFile(filePath);
    let sheetName = workbook.SheetNames.find(s => s.trim().toUpperCase() === 'SALE DATA') || workbook.SheetNames.find(s => s.trim().toLowerCase() === 'sale') || workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rawData = xlsx.utils.sheet_to_json(sheet);

    console.log(`Loaded ${rawData.length} records from sheet '${sheetName}' in '${path.basename(filePath)}'`);

    return rawData.map((row: any, idx: number) => {
        let dateVal = getCaseInsensitiveValue(row, 'Date', 'ivak\\I idnaaMk', 'Dt');
        let dateStr = dateVal ? dateVal.toString() : undefined;
        if (typeof dateVal === 'number') {
            const dateObj = new Date((dateVal - 25569) * 86400 * 1000);
            dateStr = dateObj.toISOString().split('T')[0];
        }

        const orgVal = getCaseInsensitiveValue(row, 'Organization Name', 'Organization NAME', 'Select Organization Name');
        const unitVal = getCaseInsensitiveValue(row, 'UNIT NAME', 'Unit Name', 'Select Unit Name');
        const farmerVal = getCaseInsensitiveValue(row, 'Farmer Code', 'Farmer', 'Customer Code');
        const customerVal = getCaseInsensitiveValue(row, 'Customer Name', 'Customer/Party Name', 'Party Name');
        const poNumVal = getCaseInsensitiveValue(row, 'PO Number', 'PO No');
        const poDateVal = getCaseInsensitiveValue(row, 'PO Date');
        const voucherVal = getCaseInsensitiveValue(row, 'Select Voucher', 'Voucher') || 'Sales';
        const saleLedgerVal = getCaseInsensitiveValue(row, 'Sale Ledger', 'Select Sale Ledger');
        const priceGroupVal = getCaseInsensitiveValue(row, 'Price Group');
        const matCodeVal = getCaseInsensitiveValue(row, 'Material Code', 'Code');
        const matNameVal = getCaseInsensitiveValue(row, 'Material Name', 'pSau KaV');
        const qtyVal = getCaseInsensitiveValue(row, 'Quantity', 'naga gaaoNaI');
        const rateVal = getCaseInsensitiveValue(row, 'Rate', 'dr');
        const amtVal = getCaseInsensitiveValue(row, 'Amount', 'ekuNa r@kma');
        const discPctVal = getCaseInsensitiveValue(row, 'Discount (%)', 'Discount %');
        const discRsVal = getCaseInsensitiveValue(row, 'Discount (Rs)', 'Discount Rs');
        const payRecVal = getCaseInsensitiveValue(row, 'Payment Received');
        const remarkVal = getCaseInsensitiveValue(row, 'Remark') || '';

        return {
            rowId: idx + 1,
            organization: orgVal,
            unit: unitVal,
            farmerCode: farmerVal ? farmerVal.toString() : undefined,
            customerName: customerVal,
            date: dateStr,
            poNumber: poNumVal ? poNumVal.toString() : undefined,
            poDate: poDateVal ? poDateVal.toString() : undefined,
            voucher: voucherVal,
            saleLedger: saleLedgerVal,
            priceGroup: priceGroupVal,
            materialCode: matCodeVal ? matCodeVal.toString() : undefined,
            materialName: matNameVal,
            quantity: qtyVal,
            rate: rateVal,
            amount: amtVal,
            discountPercent: discPctVal,
            discountRs: discRsVal,
            paymentReceived: payRecVal === true || payRecVal === 'Yes',
            remark: remarkVal
        };
    });
}

const reportsDir = path.join(__dirname, '..', '..', 'test-results', 'reports-sales');

try {
    fs.mkdirSync(reportsDir, { recursive: true });
} catch (e) {}

function saveLiveExcelReport(reportData: any[]) {
    const reportPath = path.join(__dirname, '..', '..', 'Sales_Invoice_Validation_Report.xlsx');
    try {
        const liveWb = xlsx.utils.book_new();
        const liveWs = xlsx.utils.json_to_sheet(reportData);
        xlsx.utils.book_append_sheet(liveWb, liveWs, "Sales Invoice Analysis Report");
        xlsx.writeFile(liveWb, reportPath);
        console.log(`[EXCEL UPDATED] ${path.basename(reportPath)} updated live (${reportData.length} records).`);
    } catch (e: any) {
        // Fallback if MS Excel app has the primary file locked
        try {
            const fallbackPath = path.join(__dirname, '..', '..', 'Sales_Invoice_Validation_Report_Live.xlsx');
            const liveWb = xlsx.utils.book_new();
            const liveWs = xlsx.utils.json_to_sheet(reportData);
            xlsx.utils.book_append_sheet(liveWb, liveWs, "Sales Invoice Analysis Report");
            xlsx.writeFile(liveWb, fallbackPath);
            console.log(`[EXCEL UPDATED] ${path.basename(fallbackPath)} updated live (${reportData.length} records).`);
        } catch (err) {}
    }
}

test.describe('Sales Invoice Automation (Live Environment)', () => {
    // Retries disabled per user instruction
    test.describe.configure({ mode: 'serial', retries: 0 });

    test('Process All Sales Invoice Records in Single Browser Window', async ({ page }) => {
        test.setTimeout(0); // Unlimited time (0 = no timeout limit)
        const testData: any[] = readSalesTestData();
        const salesInvoicePage = new SalesInvoicePage(page);
        const reportData: any[] = [];

        console.log(`\n==================================================`);
        console.log(`Starting Batch Processing of ${testData.length} Records in ONE Browser Window`);
        console.log(`==================================================\n`);

        for (let index = 0; index < testData.length; index++) {
            const data = testData[index];
            console.log(`\n--------------------------------------------------`);
            console.log(`Processing Sales Invoice Record ${index + 1}/${testData.length}`);
            console.log(`Data: Organization="${data.organization || 'Default'}", Unit="${data.unit}", FarmerCode="${data.farmerCode}", Material="${data.materialName}", Qty=${data.quantity}, Rate=${data.rate}`);
            console.log(`--------------------------------------------------`);

            // Mark record IN_PROGRESS in live Excel report immediately
            const currentItem = {
                Record_No: index + 1,
                Current_Status: 'IN_PROGRESS',
                ...data,
                Status_Organization: 'Pending',
                Status_Unit: 'Pending',
                Status_CustomerParty: 'Pending',
                Status_MaterialName: 'Pending',
                Status_ItemAddedToGrid: 'Pending',
                FinalSubmitAction: 'In Progress'
            };
            reportData.push(currentItem);
            saveLiveExcelReport(reportData);

            try {
                // Step 1: Open Sales Invoice form page
                await salesInvoicePage.navigate();

                // Step 2: Fill Form Details from Excel Data
                const status = await salesInvoicePage.fillSalesInvoiceForm(data);

                // Step 3: Log record form filled
                console.log(`Record ${index + 1} form filled successfully.`);

                // Step 4: DO NOT CLICK FINAL SUBMIT BUTTON (As requested by user)
                console.log(`[NOTICE] Final submit button click skipped per user requirement ("Skip the final submit button").`);

                reportData[index] = {
                    Record_No: index + 1,
                    Current_Status: 'COMPLETED',
                    ...data,
                    Status_Organization: status.organization ? 'Success' : 'Failed',
                    Status_Unit: status.unit ? 'Success' : 'Failed',
                    Status_CustomerParty: status.customerParty ? 'Success' : 'Failed',
                    Status_MaterialName: status.materialName ? 'Success' : 'Failed',
                    Status_ItemAddedToGrid: status.itemAdded ? 'Success' : 'Failed',
                    FinalSubmitAction: 'SKIPPED (User Request)'
                };

                const tempReportPath = path.join(reportsDir, `report-sales-${index}.json`);
                fs.writeFileSync(tempReportPath, JSON.stringify(reportData[index], null, 2));

            } catch (error: any) {
                console.error(`Error processing record ${index + 1}:`, error.message);
                reportData[index] = {
                    Record_No: index + 1,
                    Current_Status: 'FAILED',
                    ...data,
                    Status_Error: error.message,
                    FinalSubmitAction: 'FAILED (Skipped Submit)'
                };
            }

            // Save updated live Excel report on record completion
            saveLiveExcelReport(reportData);
        }

        console.log(`\n=========================================`);
        console.log(`Sales Invoice Validation Report saved to: ${path.join(__dirname, '..', '..', 'Sales_Invoice_Validation_Report.xlsx')}`);
        console.log(`TOTAL RECORDS PROCESSED: ${reportData.length}`);
        console.log(`FINAL SUBMIT STATUS: ALL SKIPPED (As requested)`);
        console.log(`=========================================\n`);
    });
});
