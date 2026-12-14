'use strict';
const {
    Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
    class Settings extends Model {
        static associate(models) {
        }
    }
    Settings.init({
        addStockOn: DataTypes.STRING,
        companyId: DataTypes.INTEGER,
        stockReduceOnIV: DataTypes.STRING,
        stockReduceOnDC: DataTypes.STRING,
        tcsapply: DataTypes.STRING,
        stockTransfer: DataTypes.STRING,
        stockUpdate: DataTypes.STRING,
        stockReconcilation: DataTypes.STRING,
        purchaseDocument: DataTypes.STRING,
        salesDocument: DataTypes.STRING,
        serviceDocument: DataTypes.STRING,
        productionFinishedGood: DataTypes.STRING,
        productionRawMaterial: DataTypes.STRING,
        productionScrapMaterial: DataTypes.STRING,
        fetchCategoryOnCustomFields: DataTypes.STRING,
        template: {
            type: DataTypes.STRING,
            defaultValue: 'default'
        },
        poMandatory: DataTypes.BOOLEAN,
        poExactQuantity: DataTypes.BOOLEAN,
        addStockOnPurchaseInvoice: DataTypes.STRING,
        printFontSize: DataTypes.INTEGER,
        storeInItemLevel: DataTypes.BOOLEAN,
        orderExactQuantityChallan: DataTypes.BOOLEAN,
        orderExactQuantityInvoice: DataTypes.BOOLEAN,
        categoryWiseCustomFields: DataTypes.BOOLEAN,
        itemInBarcodeSettings: DataTypes.JSON,
        itemOutBarcodeSettings: DataTypes.JSON,
        exactRawMaterial: DataTypes.BOOLEAN,
        defaultStores: DataTypes.JSON,
        challanExactQuantity: DataTypes.BOOLEAN,
        uniqueBomName: DataTypes.BOOLEAN,
        subHeading: DataTypes.STRING,
        subHeading2: DataTypes.STRING,
        inventorySlipTemplate: DataTypes.STRING,
        salesBasis: DataTypes.STRING,
        topSalesItemsBasis: DataTypes.STRING,
        purchaseBasis: DataTypes.STRING,
        topPurchaseItemsBasis: DataTypes.STRING,
        showTotalItemsCount: DataTypes.BOOLEAN,
        soNumberMandatoryOnInvoice: DataTypes.BOOLEAN,
        soNumberMandatoryOnChallan: DataTypes.BOOLEAN,
        dispatchStatusBasedOnChallan: DataTypes.BOOLEAN,
        uniqueGstNumber: DataTypes.BOOLEAN,
        twoStepDocumentApproval: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
    }, {
        sequelize,
        modelName: 'Settings',
    });
    return Settings;
};