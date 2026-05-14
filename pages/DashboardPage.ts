import { Page, Locator } from '@playwright/test';

export class DashboardPage {
    readonly page: Page;
    readonly generalModuleMenu: Locator;
    readonly masterSubMenu: Locator;
    readonly organizationRegistrationSubMenu: Locator;
    readonly departmentMasterSubMenu: Locator;
    readonly designationMasterSubMenu: Locator;
    readonly bankMasterSubMenu: Locator;
    readonly bankAccountRegisterSubMenu: Locator;
    readonly userRegisterSubMenu: Locator;
    readonly unitRegisterSubMenu: Locator;
    readonly routeRegisterSubMenu: Locator;
    readonly procurementModuleMenu: Locator;
    readonly rateCardMenu: Locator;
    readonly rateCardGroupSubMenu: Locator;
    readonly farmerRegisterSubMenu: Locator;
    readonly customerRegisterSubMenu: Locator;
    readonly supplierRegisterSubMenu: Locator;
    readonly createRateCardSubMenu: Locator;
    readonly rateCardAssignmentSubMenu: Locator;
    readonly customerWiseCuttingSubMenu: Locator;
    readonly fatBasedOverrateMenu: Locator;
    readonly overrateCardGroupSubMenu: Locator;
    readonly fatOverrateCardSubMenu: Locator;
    readonly overrateCardAssignmentSubMenu: Locator;
    readonly milkProcurementMenu: Locator;
    readonly farmerMilkCollectionSubMenu: Locator;


    constructor(page: Page) {
        this.page = page;
        // Modules
        this.generalModuleMenu = page.locator('#tab0, a[title*="General"], .sidebar-item:has-text("General")').first();
        this.procurementModuleMenu = page.locator('#tab1, a[title*="Procurement"], .sidebar-item:has-text("Procurement")').first();

        // The Master submenu
        this.masterSubMenu = page.locator('.accordion-item:has(button:visible)').filter({ hasText: 'Master' }).locator('button.accordion-button').first();
        
        // Master Submenu Items
        this.organizationRegistrationSubMenu = page.locator('.accordion-item:has(button:visible)').filter({ hasText: 'Master' }).locator('a').filter({ hasText: /Organization/i }).first();
        this.departmentMasterSubMenu = page.locator('.accordion-item:has(button:visible)').filter({ hasText: 'Master' }).locator('a').filter({ hasText: /Department/i }).first();
        this.designationMasterSubMenu = page.locator('.accordion-item:has(button:visible)').filter({ hasText: 'Master' }).locator('a').filter({ hasText: /Designation/i }).first();
        this.bankMasterSubMenu = page.locator('.accordion-item:has(button:visible)').filter({ hasText: 'Master' }).locator('a').filter({ hasText: /Bank Register/i }).first();
        this.bankAccountRegisterSubMenu = page.locator('.accordion-item:has(button:visible)').filter({ hasText: 'Master' }).locator('a').filter({ hasText: /Bank Account Register/i }).first();
        this.userRegisterSubMenu = page.locator('.accordion-item:has(button:visible)').filter({ hasText: 'Master' }).locator('a').filter({ hasText: /User Register/i }).first();
        this.unitRegisterSubMenu = page.locator('[id="Unit Register"]').first();
        this.routeRegisterSubMenu = page.locator('[id="Route Register"]').first();
        this.farmerRegisterSubMenu = page.locator('[id="Farmer Register"], [id="Farmer Registration"], a:has-text("Farmer Register"), a:has-text("Add Farmer")').first();
        this.customerRegisterSubMenu = page.locator('[id="Customer Register"], a:has-text("Customer Register")').first();
        this.supplierRegisterSubMenu = page.locator('[id="Supplier Register"], a:has-text("Supplier Register")').first();
        
        // Rate Card Submenu items
        this.rateCardMenu = page.locator('.accordion-item:has(button:visible)').filter({ hasText: 'Rate Card' }).locator('button.accordion-button').first();
        this.rateCardGroupSubMenu = page.locator('.accordion-item:has(button:visible)').filter({ hasText: 'Rate Card' }).locator('a').filter({ hasText: /Rate Card Group/i }).first();
        this.createRateCardSubMenu = page.locator('a').filter({ hasText: /Create Rate Card/i }).first();
        this.rateCardAssignmentSubMenu = page.locator('a').filter({ hasText: /Rate Card Assignment/i }).first();
        this.customerWiseCuttingSubMenu = page.locator('a').filter({ hasText: /Customer Wise Cutting/i }).first();
        
        // FAT Based Overrate items
        this.fatBasedOverrateMenu = page.locator('.accordion-item:has(button:visible)').filter({ hasText: /FAT Based Overrate/i }).locator('button.accordion-button').first();
        this.overrateCardGroupSubMenu = page.locator('a').filter({ hasText: /Overrate Card Group/i }).first();
        this.fatOverrateCardSubMenu = page.locator('a').filter({ hasText: /FAT Overrate Card/i }).first();
        this.overrateCardAssignmentSubMenu = page.locator('a').filter({ hasText: /Overrate Card Assignment/i }).first();

        // Milk Procurement items
        this.milkProcurementMenu = page.locator('.accordion-item:has(button:visible)').filter({ hasText: /Milk Procurement/i }).locator('button.accordion-button').first();
        this.farmerMilkCollectionSubMenu = page.locator('a').filter({ hasText: /Farmer Milk Collection/i }).first();

    }

    async clickGeneralModule() {
        await this.page.waitForLoadState('networkidle');
        await this.page.waitForTimeout(2000);
        await this.generalModuleMenu.waitFor({ state: 'visible', timeout: 15000 });
        await this.generalModuleMenu.click();
    }

    async clickProcurementModule() {
        await this.page.waitForLoadState('networkidle');
        await this.page.waitForTimeout(2000);
        await this.procurementModuleMenu.waitFor({ state: 'visible', timeout: 15000 });
        await this.procurementModuleMenu.click();
    }

    async clickMasterModule() {
        await this.page.waitForTimeout(1000);
        await this.masterSubMenu.waitFor({ state: 'visible', timeout: 10000 });
        await this.masterSubMenu.click();
    }

    async clickOrganizationRegistration() {
        await this.page.waitForTimeout(2000);
        await this.organizationRegistrationSubMenu.click({ force: true });
    }

    async clickDepartmentMaster() {
        await this.page.waitForTimeout(2000);
        await this.departmentMasterSubMenu.click({ force: true });
    }

    async clickDesignationMaster() {
        await this.page.waitForTimeout(2000);
        await this.designationMasterSubMenu.click({ force: true });
    }

    async clickBankMaster() {
        await this.page.waitForTimeout(2000);
        await this.bankMasterSubMenu.click({ force: true });
    }

    async clickBankAccountRegister() {
        await this.page.waitForTimeout(2000);
        await this.bankAccountRegisterSubMenu.click({ force: true });
    }

    async clickUserRegister() {
        await this.page.waitForTimeout(2000);
        await this.userRegisterSubMenu.click({ force: true });
    }

    async clickUnitRegister() {
        await this.page.waitForTimeout(2000);
        await this.unitRegisterSubMenu.click({ force: true });
    }

    async clickRouteRegister() {
        await this.page.waitForTimeout(2000);
        await this.routeRegisterSubMenu.click({ force: true });
    }

    async clickFarmerRegister() {
        await this.page.waitForTimeout(2000);
        await this.farmerRegisterSubMenu.click({ force: true });
    }

    async clickCustomerRegister() {
        await this.page.waitForTimeout(2000);
        await this.customerRegisterSubMenu.click({ force: true });
    }

    async clickSupplierRegister() {
        await this.page.waitForTimeout(2000);
        await this.supplierRegisterSubMenu.click({ force: true });
    }

    async clickRateCardMenu() {
        await this.page.waitForTimeout(1000);
        await this.rateCardMenu.waitFor({ state: 'visible', timeout: 10000 });
        await this.rateCardMenu.click();
    }

    async clickRateCardGroup() {
        await this.page.waitForTimeout(2000);
        await this.rateCardGroupSubMenu.click({ force: true });
    }

    async clickCreateRateCard() {
        await this.page.waitForTimeout(2000);
        await this.createRateCardSubMenu.click({ force: true });
    }

    async clickRateCardAssignment() {
        await this.page.waitForTimeout(2000);
        await this.rateCardAssignmentSubMenu.scrollIntoViewIfNeeded().catch(() => {});
        await this.rateCardAssignmentSubMenu.click({ force: true });
    }

    async clickCustomerWiseCutting() {
        await this.page.waitForTimeout(2000);
        await this.customerWiseCuttingSubMenu.scrollIntoViewIfNeeded().catch(() => {});
        await this.customerWiseCuttingSubMenu.click({ force: true });
    }

    async clickFatBasedOverrateMenu() {
        await this.page.waitForTimeout(1000);
        await this.fatBasedOverrateMenu.waitFor({ state: 'visible', timeout: 10000 });
        await this.fatBasedOverrateMenu.click();
    }

    async clickOverrateCardGroup() {
        await this.page.waitForTimeout(2000);
        await this.overrateCardGroupSubMenu.scrollIntoViewIfNeeded().catch(() => {});
        await this.overrateCardGroupSubMenu.click({ force: true });
    }

    async clickFatOverrateCard() {
        await this.page.waitForTimeout(2000);
        await this.fatOverrateCardSubMenu.scrollIntoViewIfNeeded().catch(() => {});
        await this.fatOverrateCardSubMenu.click({ force: true });
    }

    async clickOverrateCardAssignment() {
        await this.page.waitForTimeout(2000);
        await this.overrateCardAssignmentSubMenu.scrollIntoViewIfNeeded().catch(() => {});
        await this.overrateCardAssignmentSubMenu.click({ force: true });
    }

    async clickMilkProcurementMenu() {
        await this.page.waitForTimeout(1000);
        await this.milkProcurementMenu.waitFor({ state: 'visible', timeout: 10000 });
        await this.milkProcurementMenu.click();
    }

    async clickFarmerMilkCollection() {
        await this.page.waitForTimeout(2000);
        await this.farmerMilkCollectionSubMenu.scrollIntoViewIfNeeded().catch(() => {});
        await this.farmerMilkCollectionSubMenu.click({ force: true });
    }

}