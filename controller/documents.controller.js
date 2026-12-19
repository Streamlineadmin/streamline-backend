const { Op, fn, col, where, cast } = require('sequelize');
const models = require('../models');
const { documentTypes, purchaseDocuments, salesDocuments, serviceDocuments, serviceConfirmationDocuments } = require('../helpers/document-type');
const { generateTransferNumber, generateProductionId } = require('../helpers/transfer-number');
const { getTodayDateInIST, gstStateCodes } = require('../helpers/helper');
const { isValidJSON } = require('../helpers/add-level');
const axios = require('axios');
const nodemailer = require('nodemailer');
const path = require("path");
const fs = require("fs");
const crypto = require('crypto');
const { generateRfqPdf, formatDate } = require('../helpers/rfq-pdf.helper');

function buildJsonLikeSearch(columnName, values) {
  const searchValues = (Array.isArray(values) ? values : [values])
    .filter(value => typeof value === 'string' && value.trim() !== '')
    .map(value => value.trim().toLowerCase());

  if (!searchValues.length) {
    return {};
  }

  return {
    [Op.or]: searchValues.map(value =>
      where(
        fn("LOWER", cast(col(columnName), "text")),
        { [Op.like]: `%${value}%` }
      )
    ),
  };
}

async function createDocument(req, res) {
  const t = await models.sequelize.transaction();
  try {
    let { documentNumber = null } = req.body;
    const {
      documentType = null,
      documentTo = null,
      buyerName = null,
      buyerBillingAddress = null,
      advancePayment = null,
      buyerDeliveryAddress = null,
      buyerContactNumber = null,
      buyerEmail = null,
      convertToInr = false,
      supplierName = null,
      supplierBillingAddress = null,
      supplierDeliverAddress = null,
      supplierContactNo = null,
      supplierEmail = null,
      documentDate = null,
      ammendment = null,
      deliveryDate = null,
      ServiceConfirmationNumber = null,
      ServiceConfirmationDate = null,
      paymentTerm = null,
      store = null,
      rejectedStore = null,
      enquiryNumber = null,
      enquiryDate = null,
      logisticDetailsId = null,
      additionalDetails = null,
      signature = null,
      companyId = null,
      createdBy = null,
      status = null,
      ip_address = null,
      paymentDate = null,
      POCName = null,
      POCNumber = null,
      POCDate = null,
      OCNumber = null,
      OCDate = null,
      transporterName = null,
      TGNumber = null,
      TDNumber = null,
      TDDate = null,
      VehicleNumber = null,
      replyDate = null,
      Attention = null,
      invoiceNumber = null,
      invoiceDate = null,
      billDate = null,
      returnRecieveDate = null,
      creditNoteNumber = null,
      creditNotedate = null,
      items = [],
      additionalCharges = [],
      bankDetails = {},
      termsCondition = null,
      quotationNumber = null,
      quotationDate = null,
      orderConfirmationNumber = null,
      orderConfirmationDate = null,
      purchaseOrderNumber = null,
      purchaseOrderDate = null,
      grn_number = null,
      grn_Date = null,
      qualityReportNumber = null,
      qualityReportDate = null,
      indent_number = null,
      indent_date = null,
      supplier_invoice_number = null,
      supplier_invoice_date = null,
      challan_number = null,
      challan_date = null,
      debit_note_number = null,
      performaInvoiceNumber = null,
      performaInvoiceDate = null,
      salesReturnNumber = null,
      salesReturnDate = null,
      debit_note_date = null,
      pay_to_transporter = null,
      inspection_date = null,
      attachments = [],
      documentComments = null,
      tcsData = [],
      BuyerPANNumber = null,
      buyerSupplierKYCDetails = null,
      isRounded = null,
      reduceStockOnDC = '',
      reduceStockOnIV = '',
      GSTValue = null,
      buyerGSTNumber = null,
      supplierGSTNumber = null,
      is_refered = null,
      addStockOn = '',
      isDraft = false,
      purpose = '',
      requiredDate = null,
      requestedBy = '',
      department = '',
      showUnits = null,
      batches = null,
      supplyState = '',
      customFields = {},
      customForms = {},
      productionId = null,
      requestForApproval = false,
      seriesId = null,
      bomName = '',
      finishedGood = {},
      serviceOrderNumber = '',
      serviceOrderDate = '',
      contactPerson = '',
      storeInItemLevel = false,
      hideColumns = [],
      isMultiCurrency = false,
      exchangeRate = 1.0,
      currencyCode = '',
      portOfLoading = null,
      portOfDischarge = null,
      countryOfOrigin = null,
      countryOfDischarge = null,
      finalDestination = null,
      countryOfFinalDestination = null,
      lcNumber = null,
      lcIssueBank = null,
      lutNumber = null,
      lutValidTill = null,
      containerNumber = null,
      endUserCode = null,
      supplyType = null,
      companies = [],
      submissionDeadline = null,
      rfqNumber = null,
    } = req.body;

    let message = '';

    if (convertToInr) {
      const document = await models.Documents.create({
        documentType,
        documentNumber: documentNumber + "-converttoinr",
        buyerName,
        contactPerson,
        documentTo,
        buyerBillingAddress,
        advancePayment,
        GSTValue,
        buyerGSTNumber,
        supplierGSTNumber,
        buyerSupplierKYCDetails,
        is_refered,
        buyerDeliveryAddress,
        buyerContactNumber,
        buyerEmail,
        supplierName,
        supplierBillingAddress,
        supplierDeliverAddress,
        supplierContactNo,
        supplierEmail,
        documentDate,
        ammendment,
        deliveryDate,
        ServiceConfirmationNumber,
        ServiceConfirmationDate,
        paymentTerm,
        store,
        rejectedStore,
        enquiryNumber,
        enquiryDate,
        logisticDetailsId,
        additionalDetails,
        signature,
        companyId,
        createdBy,
        status: requestForApproval ? 29 : status,
        ip_address,
        paymentDate,
        POCName,
        POCNumber,
        POCDate,
        OCNumber,
        OCDate,
        transporterName,
        TGNumber,
        TDNumber,
        TDDate,
        VehicleNumber,
        replyDate,
        Attention,
        invoiceNumber,
        invoiceDate,
        billDate,
        returnRecieveDate,
        creditNoteNumber,
        creditNotedate,
        quotationNumber,
        quotationDate,
        orderConfirmationNumber,
        orderConfirmationDate,
        purchaseOrderNumber,
        purchaseOrderDate,
        grn_number,
        grn_Date: grn_number ? grn_Date : null,
        qualityReportNumber,
        qualityReportDate: qualityReportNumber ? qualityReportDate : null,
        indent_number,
        indent_date,
        supplier_invoice_number,
        supplier_invoice_date,
        challan_number,
        challan_date,
        debit_note_number,
        debit_note_date,
        performaInvoiceNumber,
        salesReturnNumber,
        salesReturnDate,
        performaInvoiceDate,
        pay_to_transporter,
        inspection_date,
        BuyerPANNumber,
        isRounded,
        tcsData,
        addStockOn,
        purpose,
        requiredDate,
        requestedBy,
        department,
        showUnits,
        supplyState,
        customFields,
        customForms,

        serviceOrderDate,
        serviceOrderNumber,
        hideColumns,
        isMultiCurrency,
        exchangeRate,
        currencyCode,
        portOfLoading,
        portOfDischarge,
        countryOfOrigin,
        countryOfDischarge,
        finalDestination,
        countryOfFinalDestination,
        lcNumber,
        lcIssueBank,
        lutNumber,
        lutValidTill,
        containerNumber,
        endUserCode,
        supplyType,
        rfqNumber
      }, { transaction: t });
      await Promise.all([
        models.DocumentItems.bulkCreate(
          items.map(item => {
            return ({
              documentNumber: document.documentNumber,
              companyId: companyId,
              itemId: item.itemId,
              itemName: item.itemName,
              HSN: item.HSN,
              UOM: item.UOM,
              quantity: item.quantity,
              price: item.price,
              discountOne: item.discountOne,
              discountTwo: item.discountTwo,
              totalDiscount: item.totalDiscount,
              taxType: item.taxType,
              tax: item.tax,
              totalTax: item.totalTax,
              totalBeforeTax: item.totalBeforeTax,
              totalAfterTax: item.totalAfterTax,
              receivedToday: item.receivedToday || 0,
              pendingQuantity: documentType === "Sales Order" ? 0 : (item.pendingQuantity || 0),
              receivedQuantity: documentType === "Sales Order" ? 0 : (item.receivedQuantity || 0),
              auQuantity: item?.auQuantity,
              alternateUnit: item?.alternateUnit,
              conversionFactor: item?.conversionFactor,
              ServiceID: item?.ServiceID,
              ServiceName: item?.ServiceName,
              additionalDetails: item?.additionalDetails,
              customFields: item?.customFields,
              customForms: item?.customForms,

              imageUrl: item?.imageUrl,
              category: item?.category,
              store: item?.store,
              poNumbers: documentType === 'Invoice' ? item?.poNumbers ? item.poNumbers : null : null,
              uniqueId: item?.uniqueId || crypto.randomUUID(),
              packagingData: item?.packagingData || null,
            })
          }), { transaction: t }
        ),
        models.DocumentAdditionalCharges.bulkCreate(
          additionalCharges?.filter((charge) => charge?.chargingFor)?.map(charge => ({
            companyId: companyId,
            documentNumber: document.documentNumber,
            chargingFor: charge.chargingFor,
            price: charge.price,
            tax: charge.tax,
            total: charge.total,
            status: charge.status,
            ip_address: charge.ip_address
          })), { transaction: t }
        ),
        models.DocumentBankDetails.create({
          documentNumber: document.documentNumber,
          companyId: companyId,
          bankName: bankDetails.bankName || null,
          accountName: bankDetails.accountName || null,
          accountNumber: bankDetails.accountNumber || null,
          branch: bankDetails.branch || null,
          IFSCCode: bankDetails.IFSCCode || null,
          MICRCode: bankDetails.MICRCode || null,
          address: bankDetails.address || null,
          SWIFTCode: bankDetails.SWIFTCode || null,
          status: bankDetails.status || 1,
          ip_address: bankDetails.ip_address || null,
          achRoutingNumber: bankDetails.achRoutingNumber || null,
          fedwireRoutingNumber: bankDetails.fedwireRoutingNumber || null,
        }, { transaction: t }),
        models.DocumentAttachments.bulkCreate(
          attachments.map(attachment => ({
            documentNumber: document.documentNumber,
            companyId: companyId,
            attachmentName: attachment
          })), { transaction: t }
        ),

      ]);
      await t.commit();
      return res.status(201).json({
        message: "Document Converted to INR successfully!",
        documentNumber: document.documentNumber,
        data: { documentNumber: document.documentNumber }
      });
    }

    if (!isDraft) {
      if (documentType != documentTypes.purchaseInvoice && documentType != "Service Invoice") {
        if (seriesId) {
          const documentSeriesTarget = await models.DocumentSeries.findOne({
            where: { id: seriesId },
            transaction: t,
            lock: t.LOCK.UPDATE
          });
          if (documentSeriesTarget) {
            documentNumber = documentSeriesTarget.prefix + documentSeriesTarget.nextNumber;
            await documentSeriesTarget.update({ nextNumber: documentSeriesTarget.nextNumber + 1 }, { transaction: t });
          }
        } else {
          const defaultSeriesTarget = await models.DocumentSeries.findOne({
            where: { companyId: Number(companyId), DocType: documentType, default: 1 },
            transaction: t,
            lock: t.LOCK.UPDATE
          });
          if (defaultSeriesTarget) {
            documentNumber = defaultSeriesTarget.prefix + defaultSeriesTarget.nextNumber;
            await defaultSeriesTarget.update({ nextNumber: defaultSeriesTarget.nextNumber + 1 }, { transaction: t });
          }
        }
      }

      const doc = await models.Documents.findOne({
        where: {
          documentNumber,
          companyId,
        },
        transaction: t
      });
      if (doc) {
        await t.rollback();
        return res.status(409).json({
          message: 'Document Already Exist with this Document Number.'
        })
      }
    }
    let document = null;
    if (!isDraft) document = await models.Documents.create({
      documentType,
      documentNumber,
      buyerName,
      contactPerson,
      documentTo,
      buyerBillingAddress,
      advancePayment,
      GSTValue,
      buyerGSTNumber,
      supplierGSTNumber,
      buyerSupplierKYCDetails,
      is_refered,
      buyerDeliveryAddress,
      buyerContactNumber,
      buyerEmail,
      supplierName,
      supplierBillingAddress,
      supplierDeliverAddress,
      supplierContactNo,
      supplierEmail,
      documentDate,
      ammendment,
      deliveryDate,
      ServiceConfirmationNumber,
      ServiceConfirmationDate,
      paymentTerm,
      store,
      rejectedStore,
      enquiryNumber,
      enquiryDate,
      logisticDetailsId,
      additionalDetails,
      signature,
      companyId,
      createdBy,
      status: requestForApproval ? 29 : status,
      ip_address,
      paymentDate,
      POCName,
      POCNumber,
      POCDate,
      OCNumber,
      OCDate,
      transporterName,
      TGNumber,
      TDNumber,
      TDDate,
      VehicleNumber,
      replyDate,
      Attention,
      invoiceNumber,
      invoiceDate,
      billDate,
      returnRecieveDate,
      creditNoteNumber,
      creditNotedate,
      quotationNumber,
      quotationDate,
      orderConfirmationNumber,
      orderConfirmationDate,
      purchaseOrderNumber,
      purchaseOrderDate,
      grn_number,
      grn_Date: grn_number ? grn_Date : null,
      qualityReportNumber,
      qualityReportDate: qualityReportNumber ? qualityReportDate : null,
      indent_number,
      indent_date,
      supplier_invoice_number,
      supplier_invoice_date,
      challan_number,
      challan_date,
      debit_note_number,
      debit_note_date,
      performaInvoiceNumber,
      salesReturnNumber,
      salesReturnDate,
      performaInvoiceDate,
      pay_to_transporter,
      inspection_date,
      BuyerPANNumber,
      isRounded,
      tcsData,
      addStockOn,
      purpose,
      requiredDate,
      requestedBy,
      department,
      showUnits,
      supplyState,
      customFields,
      customForms,
      serviceOrderDate,
      serviceOrderNumber,
      hideColumns,
      isMultiCurrency,
      exchangeRate,
      currencyCode,
      portOfLoading,
      portOfDischarge,
      countryOfOrigin,
      countryOfDischarge,
      finalDestination,
      countryOfFinalDestination,
      lcNumber,
      lcIssueBank,
      lutNumber,
      lutValidTill,
      containerNumber,
      endUserCode,
      supplyType,
      submissionDeadline,
      rfqNumber,
      rfqDetails: {
        companies: companies || []
      }
    }, { transaction: t });

    else {
      document = await models.Documents.findOne({
        where: {
          companyId,
          documentNumber
        },
        transaction: t
      });
    }

    if (isDraft) document.update({
      documentType,
      contactPerson,
      documentNumber,
      buyerName,
      documentTo,
      buyerBillingAddress,
      advancePayment,
      GSTValue,
      buyerGSTNumber,
      supplierGSTNumber,
      is_refered,
      buyerDeliveryAddress,
      buyerContactNumber,
      buyerEmail,
      supplierName,
      supplierBillingAddress,
      supplierDeliverAddress,
      supplierContactNo,
      supplierEmail,
      documentDate,
      ammendment,
      deliveryDate,
      ServiceConfirmationNumber,
      ServiceConfirmationDate,
      paymentTerm,
      store,
      rejectedStore,
      enquiryNumber,
      enquiryDate,
      logisticDetailsId,
      additionalDetails,
      signature,
      companyId,
      createdBy,
      status: requestForApproval ? 29 : status,
      ip_address,
      paymentDate,
      POCName,
      POCNumber,
      POCDate,
      OCNumber,
      OCDate,
      transporterName,
      TGNumber,
      TDNumber,
      TDDate,
      VehicleNumber,
      replyDate,
      Attention,
      invoiceNumber,
      invoiceDate,
      billDate,
      returnRecieveDate,
      creditNoteNumber,
      creditNotedate,
      quotationNumber,
      quotationDate,
      orderConfirmationNumber,
      orderConfirmationDate,
      purchaseOrderNumber,
      purchaseOrderDate,
      grn_number,
      grn_Date: grn_number ? grn_Date : null,
      qualityReportNumber,
      qualityReportDate: qualityReportNumber ? qualityReportDate : null,
      indent_number,
      indent_date,
      supplier_invoice_number,
      supplier_invoice_date,
      challan_number,
      challan_date,
      debit_note_number,
      debit_note_date,
      performaInvoiceNumber,
      salesReturnNumber,
      salesReturnDate,
      performaInvoiceDate,
      pay_to_transporter,
      inspection_date,
      BuyerPANNumber,
      isRounded,
      tcsData,
      addStockOn,
      purpose,
      requiredDate,
      requestedBy,
      department,
      showUnits,
      supplyState,
      customFields,
      customForms,
      serviceOrderDate,
      serviceOrderNumber,
      hideColumns,
      isMultiCurrency,
      exchangeRate,
      currencyCode,
      portOfLoading,
      portOfDischarge,
      countryOfOrigin,
      countryOfDischarge,
      finalDestination,
      countryOfFinalDestination,
      lcNumber,
      lcIssueBank,
      lutNumber,
      lutValidTill,
      containerNumber,
      endUserCode,
      supplyType,
      submissionDeadline,
      rfqNumber,
      rfqDetails: {
        companies: companies || []
      }
    }, {
      where: {
        companyId,
        documentNumber
      },
      transaction: t
    });

    if (status && documentType === documentTypes.purchaseOrder && indent_number) {
      const indent_numbers = indent_number.split(',');
      const conversionFactorMap = {};
      const itemsMap = items.reduce((item, current) => {
        const key = current?.uniqueId || current.itemId;
        item[key] = current.quantity;
        conversionFactorMap[key] = current.conversionFactor || 1;
        return item;
      }, {});
      for (const ind_number of indent_numbers) {
        const purchaseRequest = await models.Documents.findOne({
          where: {
            companyId,
            documentNumber: ind_number
          },
          transaction: t
        });
        if (purchaseRequest) {
          const purchaseRequestItems = await models.DocumentItems.findAll({
            where: {
              companyId,
              documentNumber: ind_number
            },
            transaction: t
          });
          const purchaseRequestItemsMap = {};
          const consumeItemsMap = {};

          for (const current of purchaseRequestItems) {
            const key = current?.uniqueId || current.itemId;
            let quantity = 0, remaining = 0;
            if (current.receivedToday) quantity += current.receivedToday;
            if (itemsMap[key]) {
              if ((quantity + (itemsMap[key] * ((conversionFactorMap[key] || 1) / (current.conversionFactor || 1)))) > current.quantity) {
                remaining = (quantity + (itemsMap[key] * ((conversionFactorMap[key] || 1) / (current.conversionFactor || 1)))) - current.quantity;
                quantity = current.quantity;
                current.receivedToday = quantity;
                consumeItemsMap[key] = (itemsMap[key] * ((conversionFactorMap[key] || 1) / (current.conversionFactor || 1))) - remaining;
              }
              else {
                quantity += (itemsMap[key] * ((conversionFactorMap[key] || 1) / (current.conversionFactor || 1)));
                current.receivedToday = quantity;
              }
            }

            itemsMap[key] && await current.update({ receivedToday: quantity }, { transaction: t });
            itemsMap[key] = remaining;
            if (purchaseRequestItemsMap[key]) {
              purchaseRequestItemsMap[key] += current.quantity;
            } else {
              purchaseRequestItemsMap[key] = current.quantity;
            }
          }

          let status = purchaseRequest.status, isPartial = false;
          for (const current of purchaseRequestItems) {
            if (current?.quantity > current?.receivedToday) {
              isPartial = true;
              if (status == 1) {
                status = 14;
              }
              break;
            }
          }
          if (!isPartial) {
            if (status == 1 || status == 14) {
              status = 16;
            }
            else if (status == 15) status = 17;
          }
          await purchaseRequest.update({ status }, { transaction: t });
        }
      }
    }

    if (status && (documentType === documentTypes.salesQuotation && enquiryNumber)) {
      const existingDocument = await models.Documents.findOne({
        where: { documentNumber: enquiryNumber, companyId },
        transaction: t
      });

      if (existingDocument) {
        await existingDocument.update({
          quotationNumber: documentNumber,
          is_refered: true,
          status: 8
        }, { transaction: t });
      }
    }

    if (status && documentType === documentTypes.orderConfirmation && quotationNumber) {
      const existingDocument = await models.Documents.findOne({
        where: { documentNumber: quotationNumber, companyId },
        transaction: t
      });

      if (existingDocument) {
        await existingDocument.update({
          orderConfirmationNumber: documentNumber,
          is_refered: true,
          status: 9
        }, { transaction: t });
      }
    }

    if (status && ((documentType === documentTypes.deliveryChallan || documentType === documentTypes.invoice) && orderConfirmationNumber)) {
      const currentItemsMap = items.reduce((acc, current) => {
        const key = current?.uniqueId || current.itemId;
        acc[key] = Number(current.quantity);
        return acc;
      }, {});
      const orderConfirmationNumbers = await models.Documents.findAll({
        where: {
          companyId,
          documentNumber: {
            [Op.in]: orderConfirmationNumber.split(",")
          },
          documentType: 'Sales Order'
        },
        attributes: ['documentNumber'],
        order: [['createdAt', 'ASC']],
        transaction: t
      });
      for (const oc_number of orderConfirmationNumbers) {
        const existingDocument = await models.Documents.findOne({
          where: { documentNumber: oc_number.documentNumber, companyId },
          transaction: t
        });
        if (existingDocument) {
          // Find all Document Items against orderConfirmationNumber 
          const documentItems = await models.DocumentItems.findAll({
            where: {
              companyId,
              documentNumber: oc_number.documentNumber
            },
            transaction: t
          });

          // Create a map of documentsItems with uniqueId/itemId as key and quantity as value
          const documentsItemMap = documentItems?.reduce((acc, current) => {
            const key = current?.uniqueId || current.itemId;
            acc[key] = current.quantity;
            return acc;
          }, {});

          // Create deliverychallan or invoice items map where uniqueId/itemId is key and quantity as value
          const deliveryChallanItemsMap = documentItems?.reduce((acc, current) => {
            const key = current?.uniqueId || current.itemId;
            acc[key] = documentType === "Invoice" ? (current.pendingQuantity || 0) : (current?.receivedQuantity || 0)
            return acc;
          }, {});
          // Add quantity of existing items in dellivery challan items map
          for (const item of documentItems) {
            const key = item?.uniqueId || item.itemId;
            if (!documentsItemMap?.[key] || !currentItemsMap?.[key]) continue;
            // const remainingNeeded = Math.max(0, documentsItemMap[key] - (deliveryChallanItemsMap[key] || 0));
            // const amountToConsume = Math.min(remainingNeeded, currentItemsMap[key]);
            // if (deliveryChallanItemsMap[key]) deliveryChallanItemsMap[key] += amountToConsume;
            // else deliveryChallanItemsMap[key] = amountToConsume;
            // currentItemsMap[key] -= amountToConsume;
            await item.update(
              documentType === "Invoice"
                ? {
                  pendingQuantity:
                    (Number(item?.pendingQuantity) || 0) +
                    (Number(currentItemsMap[key]) || 0),
                }
                : {
                  receivedQuantity:
                    (Number(item?.receivedQuantity) || 0) +
                    (Number(currentItemsMap[key]) || 0),
                },
              { transaction: t }
            );
          }

          let statusCode = 0, handleStatus = existingDocument.status, returned = false, existingDocStatus = existingDocument.status;
          if (handleStatus > 32) {
            returned = handleStatus;
            if (handleStatus == 33 || handleStatus == 37) {
              existingDocStatus = 10;
            }
            else if (handleStatus == 34 || handleStatus == 38) {
              existingDocStatus = 11;
            }
            else if (handleStatus == 35 || handleStatus == 39) {
              existingDocStatus = 12;
            }
            else if (handleStatus == 36 || handleStatus == 40) {
              existingDocStatus = 13;
            }
            else if (handleStatus == 41 || handleStatus == 45) {
              existingDocStatus = 19;
            }
            else if (handleStatus == 42 || handleStatus == 46) {
              existingDocStatus = 20;
            }
            else if (handleStatus == 43 || handleStatus == 47) {
              existingDocStatus = 21;
            }
            else if (handleStatus == 44 || handleStatus == 48) {
              existingDocStatus = 22;
            }
          }

          // comapare documentsItem map and delivery challam items map 
          for (const elem of Object.keys(documentsItemMap)) {
            if (documentsItemMap[elem] > (deliveryChallanItemsMap[elem] + (currentItemsMap?.[elem] || 0))) {
              statusCode = documentType === documentTypes.invoice ? 12 : 10;
              break;
            }
          }

          if (!statusCode) {
            if (documentType === documentTypes.invoice) {
              // handle completely billing status
              if (existingDocStatus === 1 || existingDocStatus === 12) {
                handleStatus = 13;
              }
              // handle partially delivered completely billed
              if (existingDocStatus === 10 || existingDocStatus == 19) {
                handleStatus = 20;
              }
              // handle completely delivered completely billed
              if (existingDocStatus === 11 || existingDocStatus === 21) {
                handleStatus = 22;
              }
            } else {
              // handle completely deliver status
              if (existingDocStatus === 1 || existingDocStatus === 10) {
                handleStatus = 11;
              }
              // handle partially billed completely deliver
              if (existingDocStatus === 12 || existingDocStatus == 19) {
                handleStatus = 21;
              }
              // handle completely delivered completely billed
              if (existingDocStatus === 13 || existingDocStatus === 20) {
                handleStatus = 22;
              }
            }
          }
          else {
            if (documentType === documentTypes.invoice) {
              // handle partially billing status
              if (existingDocStatus === 1 || existingDocStatus === 12) {
                handleStatus = 12;
              }
              // handle partially delivered partially billed
              if (existingDocStatus === 10) {
                handleStatus = 19;
              }
              // handle completely delivered partially billed
              if (existingDocStatus === 11) {
                handleStatus = 21;
              }
            } else {
              // handle partially deliver status
              if (existingDocStatus === 1 || existingDocStatus === 10) {
                handleStatus = 10;
              }
              // handle partially billed partially deliver
              if (existingDocStatus === 12) {
                handleStatus = 19;
              }
              // handle partially delivered completely billed
              if (existingDocStatus === 13) {
                handleStatus = 20;
              }
            }
          }

          if (returned) {
            let partial = false;
            if (returned == 33 || returned == 34 || returned == 35 || returned == 36 ||
              returned == 41 || returned == 42 || returned == 43 || returned == 44
            ) partial = true;
            if (handleStatus == 10) {
              if (partial) {
                handleStatus = 33;
              }
              else {
                handleStatus = 37;
              }
            }
            else if (handleStatus == 11) {
              if (partial) {
                handleStatus = 34;
              }
              else {
                handleStatus = 38;
              }
            }
            else if (handleStatus == 12) {
              if (partial) {
                handleStatus = 35;
              }
              else {
                handleStatus = 39;
              }
            }
            else if (handleStatus == 13) {
              if (partial) {
                handleStatus = 36;
              }
              else {
                handleStatus = 40;
              }
            }
            else if (handleStatus == 19) {
              if (partial) {
                handleStatus = 41;
              }
              else {
                handleStatus = 45;
              }
            }
            else if (handleStatus == 20) {
              if (partial) {
                handleStatus = 42;
              }
              else {
                handleStatus = 46;
              }
            }
            else if (handleStatus == 21) {
              if (partial) {
                handleStatus = 43;
              }
              else {
                handleStatus = 47;
              }
            }
            else if (handleStatus == 22) {
              if (partial) {
                handleStatus = 44;
              }
              else {
                handleStatus = 48;
              }
            }
          }

          // update the status accordingly
          await existingDocument.update({
            status: handleStatus
          }, { transaction: t });
        }
      }
    }

    if (status && (documentType === documentTypes.goodsReceive || documentType === documentTypes.purchaseInvoice) && purchaseOrderNumber) {
      const existingDocument = await models.Documents.findOne({
        where: { documentNumber: purchaseOrderNumber, companyId },
        transaction: t
      });

      if (existingDocument) {
        const documentItems = await models.DocumentItems.findAll({
          where: {
            companyId,
            documentNumber: purchaseOrderNumber
          }
        });
        const documentsItemMap = documentItems?.reduce((acc, current) => {
          const key = current?.uniqueId || current.itemId;
          acc[key] = Number(current.quantity) || 0;
          return acc;
        }, {}) || {};

        const purchaseDoc = await models.Documents.findAll({
          where: {
            purchaseOrderNumber,
            documentType,
            companyId,
            documentNumber: { [Op.ne]: documentNumber },
            status: {
              [Op.notIn]: [0, 2]
            }
          },
          transaction: t
        });

        const documentNumbers = purchaseDoc.map(doc => doc.documentNumber);

        const purchaseDocItems = await models.DocumentItems.findAll({
          where: {
            documentNumber: documentNumbers,
            companyId
          }
        });

        const purchaseDocItemsMap = purchaseDocItems?.reduce((acc, current) => {
          const key = current?.uniqueId || current?.itemId;
          acc[key] = (acc[key] || 0) + Number(current.receivedToday || current.quantity || 0);
          return acc;
        }, {}) || {};

        // Add quantity of existing items in purchase documents items map
        for (const item of items) {
          const key = item?.uniqueId || item.itemId;
          purchaseDocItemsMap[key] = (purchaseDocItemsMap[key] || 0) + Number(item.receivedToday || item.quantity || 0);
        }

        console.log('objectdata', purchaseDocItemsMap, documentsItemMap);
        let statusCode = 0;

        // compare documentsItem map and purchaseDoc items map
        for (const elem of Object.keys(documentsItemMap)) {
          const processedQty = purchaseDocItemsMap[elem] || 0;
          if (documentsItemMap[elem] > processedQty) {
            statusCode = 1;
            break;
          }
        }

        if (!statusCode) {
          for (const elem of Object.keys(documentsItemMap)) {
            const processedQty = purchaseDocItemsMap[elem] || 0;
            if (documentsItemMap[elem] < processedQty) {
              statusCode = 2;
              break;
            }
          }
        }

        const currStatus = existingDocument.status;

        // Current Receiving Dimension: None, PR (Partially Received), FR (Fully Received), ER (Excess Received)
        let recState = 'None';
        if ([4, 23, 26].includes(currStatus)) recState = 'PR';
        else if ([5, 24, 27].includes(currStatus)) recState = 'FR';
        else if ([6, 25, 28].includes(currStatus)) recState = 'ER';

        // Current Billing Dimension: None, PB (Partially Billed), CB (Completely Billed)
        let billState = 'None';
        if ([12, 23, 24, 25].includes(currStatus)) billState = 'PB';
        else if ([13, 26, 27, 28].includes(currStatus)) billState = 'CB';

        // Update the dimension corresponding to current documentType
        if (documentType === documentTypes.goodsReceive) {
          recState = statusCode === 1 ? 'PR' : (statusCode === 2 ? 'ER' : 'FR');
        } else if (documentType === documentTypes.purchaseInvoice) {
          billState = statusCode === 1 ? 'PB' : 'CB';
        }

        const statusMatrix = {
          'None_None': 1,
          'None_PB': 12,
          'None_CB': 13,
          'PR_None': 4,
          'PR_PB': 23,
          'PR_CB': 26,
          'FR_None': 5,
          'FR_PB': 24,
          'FR_CB': 27,
          'ER_None': 6,
          'ER_PB': 25,
          'ER_CB': 28
        };

        const handleStatus = statusMatrix[`${recState}_${billState}`] || currStatus;

        await existingDocument.update({
          status: handleStatus
        }, { transaction: t });
      }
    }

    if (isDraft) {
      await models.CompanyTermsCondition.destroy({
        where: {
          companyId,
          documentNumber
        },
        transaction: t
      });
    }
    const companyTermsCondition = await models.CompanyTermsCondition.create({
      companyId: companyId,
      termsCondition: termsCondition || [],
      ip_address: ip_address,
      documentNumber: document.documentNumber,
      createdAt: new Date(),
      updatedAt: new Date()
    }, { transaction: t });

    companyTermsCondition?.id && await models.Documents.update({
      companyTermsConditionId: companyTermsCondition.id
    }, {
      where: {
        companyId,
        documentNumber
      },
      transaction: t
    });

    if (isDraft) {
      await Promise.all([
        models.DocumentItems.destroy({
          where: {
            companyId,
            documentNumber
          },
          transaction: t
        }),
        models.DocumentAdditionalCharges.destroy({
          where: {
            companyId,
            documentNumber
          },
          transaction: t
        }),
        models.DocumentBankDetails.destroy({
          where: {
            companyId,
            documentNumber
          },
          transaction: t
        }),
        models.DocumentAttachments.destroy({
          where: {
            companyId,
            documentNumber
          },
          transaction: t
        }),
        models.DocumentComments.destroy(
          {
            where: { documentId: document.id },
            transaction: t
          })
      ]);
    }

    await Promise.all([
      models.DocumentItems.bulkCreate(
        items.map(item => {
          return ({
            documentNumber: document.documentNumber,
            companyId: companyId,
            itemId: item.itemId,
            itemName: item.itemName,
            HSN: item.HSN,
            UOM: item.UOM,
            quantity: item.quantity,
            price: item.price,
            discountOne: item.discountOne,
            discountTwo: item.discountTwo,
            totalDiscount: item.totalDiscount,
            taxType: item.taxType,
            tax: item.tax,
            totalTax: item.totalTax,
            totalBeforeTax: item.totalBeforeTax,
            totalAfterTax: item.totalAfterTax,
            receivedToday: item.receivedToday || 0,
            pendingQuantity: documentType === "Sales Order" ? 0 : (item.pendingQuantity || 0),
            receivedQuantity: documentType === "Sales Order" ? 0 : (item.receivedQuantity || 0),
            auQuantity: item?.auQuantity,
            alternateUnit: item?.alternateUnit,
            conversionFactor: item?.conversionFactor,
            ServiceID: item?.ServiceID,
            ServiceName: item?.ServiceName,
            additionalDetails: item?.additionalDetails,
            customFields: item?.customFields,
            customForms: item?.customForms,
            imageUrl: item?.imageUrl,
            category: item?.category,
            store: item?.store,
            poNumbers: documentType === 'Invoice' ? item?.poNumbers ? item.poNumbers : null : null,
            uniqueId: item?.uniqueId || crypto.randomUUID(),
            packagingData: item?.packagingData || null,
          })
        }), { transaction: t }
      ),
      models.DocumentAdditionalCharges.bulkCreate(
        additionalCharges?.filter((charge) => charge?.chargingFor)?.map(charge => ({
          companyId: companyId,
          documentNumber: document.documentNumber,
          chargingFor: charge.chargingFor,
          price: charge.price,
          tax: charge.tax,
          total: charge.total,
          status: charge.status,
          ip_address: charge.ip_address
        })), { transaction: t }
      ),
      models.DocumentBankDetails.create({
        documentNumber: document.documentNumber,
        companyId: companyId,
        bankName: bankDetails.bankName || null,
        accountName: bankDetails.accountName || null,
        accountNumber: bankDetails.accountNumber || null,
        branch: bankDetails.branch || null,
        IFSCCode: bankDetails.IFSCCode || null,
        MICRCode: bankDetails.MICRCode || null,
        address: bankDetails.address || null,
        SWIFTCode: bankDetails.SWIFTCode || null,
        status: bankDetails.status || 1,
        ip_address: bankDetails.ip_address || null,
        achRoutingNumber: bankDetails.achRoutingNumber || null,
        fedwireRoutingNumber: bankDetails.fedwireRoutingNumber || null,
      }, { transaction: t }),
      models.DocumentAttachments.bulkCreate(
        attachments.map(attachment => ({
          documentNumber: document.documentNumber,
          companyId: companyId,
          attachmentName: attachment
        })), { transaction: t }
      ),
      models.DocumentComments.create(
        {
          documentId: document.id,   // Ensure documentId is used as FK
          commentText: documentComments,
          createdBy: createdBy,
          createdAt: new Date(),
          updatedAt: new Date()
        }, { transaction: t }),
    ]);

    if (status && (documentType == documentTypes.goodsReceive || documentType == documentTypes.qualityReport)) {
      let purchase_order = '';
      if (documentType === documentTypes.goodsReceive) {
        purchase_order = await models.Documents.findOne({
          where: {
            documentNumber: purchaseOrderNumber,
            companyId
          },
          transaction: t
        });
        if (purchase_order) {
          if (purchase_order?.addStockOn === 'GRN') {
            await models.Documents.update({ addStockOn: 'GRN' },
              {
                where: {
                  documentNumber,
                  companyId
                },
                transaction: t
              }
            );
          }
        }
      }
      else {
        const grn = await models.Documents.findOne({
          where: {
            documentNumber: grn_number,
            companyId
          },
          transaction: t
        });
        purchase_order = await models.Documents.findOne({
          where: {
            documentNumber: grn.purchaseOrderNumber,
            companyId
          },
          transaction: t
        });
        await models.Documents.update(
          { status: 7 },
          {
            where: {
              documentNumber: grn_number,
              companyId
            },
            transaction: t
          }
        );
      }
      const existingItems = await models.Items.findAll({
        where: {
          companyId: Number(companyId)
        },
        raw: true,
        transaction: t
      });
      const stores = await models.Store.findAll({
        where: {
          companyId: Number(companyId)
        },
        raw: true,
        transaction: t
      });
      const itemsMap = new Map(existingItems.map(existingItem => [existingItem.itemId, existingItem.id]));
      const storesMap = new Map(stores.map(store => [store.name, store.id]));
      if ((documentType === documentTypes.goodsReceive && purchase_order.addStockOn == 'GRN') || (documentType === documentTypes.qualityReport && purchase_order.addStockOn == 'QR')) {
        const settings = await models.Settings.findOne({
          where: {
            companyId: Number(companyId)
          },
          raw: true,
          transaction: t
        });
        const approvalCount = await models.InventoryApproval.count({
          where: {
            companyId
          },
          transaction: t
        });
        const approval = await models.InventoryApproval.create({
          approvalId: `INA${approvalCount + 1}`,
          documentType,
          documentNumber,
          approvalStatus: settings?.['purchaseDocument'] == 'manual' ? 'Pending' : 'Auto Approved',
          requestedBy: createdBy,
          companyId: companyId,
          status: 1,
          approvedBy: null
        }, { transaction: t });
        message = settings?.['purchaseDocument'] == 'manual' ? 'inventory' : '';
        const purchaseItems = await models.DocumentItems.findAll({
          where: {
            companyId: Number(companyId),
            documentNumber: purchaseOrderNumber
          },
          transaction: t
        });
        const total = purchaseItems?.reduce((acc, curr) => {
          acc += Number(curr.totalBeforeTax);
          return acc;
        }, 0);
        const purchaseAdditionalCharges = await models.DocumentAdditionalCharges.findAll({
          where: {
            documentNumber: purchaseOrderNumber,
            companyId: Number(companyId)
          },
          transaction: t
        });

        const additionalCost = purchaseAdditionalCharges?.reduce((acc, curr) => {
          acc += Number(curr.total);
          return acc;
        }, 0) || 0;

        const priceMap = purchaseItems?.reduce((acc, curr) => {
          const percent = (Number(curr.totalBeforeTax) / total) * 100;
          acc[curr?.uniqueId || curr.itemId] = ((Number(curr.totalAfterTax)) + ((percent * additionalCost) / 100)) / curr.quantity;
          return acc;
        }, {});

        const purchaseInvoice = await models.Documents.findOne({
          where: {
            purchaseOrderNumber,
            documentType: "Purchase Invoice",
            companyId: Number(companyId)
          },
          transaction: t
        });
        if (purchaseInvoice) {
          const purchaseItems = await models.DocumentItems.findAll({
            where: {
              companyId: Number(companyId),
              documentNumber: purchaseInvoice.documentNumber
            },
            transaction: t
          });
          if (Array.isArray(purchaseItems) && purchaseItems.length) {
            purchaseItems.forEach((item) => {
              priceMap[item?.uniqueId || item.itemId] = Number(item.totalAfterTax) / item.quantity
            })
          }
        }

        await Promise.all([models.StoreItems.bulkCreate(items?.filter(item => item?.receivedToday).map(item => {
          const itemId = itemsMap.get(item.itemId) || null;
          const storeId = (!storeInItemLevel ? storesMap.get(store) : storesMap.get(item?.store)) || null;
          return {
            storeId,
            itemId,
            quantity: settings?.['purchaseDocument'] == 'manual' ? 0 : ((item?.receivedToday * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0),
            status: 1,
            addedBy: createdBy,
            price: (priceMap?.[item?.uniqueId || item.itemId] || item?.price) / (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1)),
            documentNumber: document.documentNumber,
            approvalId: approval.id,
            quantityForApproval: (item?.receivedToday * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0
          }
        })
        ),
        models.StockTransfer.bulkCreate(items?.filter(item => item?.receivedToday).map(item => {
          const itemId = itemsMap.get(item.itemId) || null;
          const storeId = (!storeInItemLevel ? storesMap.get(store) : storesMap.get(item?.store)) || null;
          return {
            transferNumber: item?.transferNumber,
            fromStoreId: null,
            itemId,
            quantity: settings?.['purchaseDocument'] == 'manual' ? 0 : ((item?.receivedToday * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0),
            toStoreId: storeId,
            transferDate: new Date().toISOString(),
            transferredBy: createdBy,
            comment: '',
            companyId,
            price: (priceMap?.[item?.uniqueId || item.itemId] || item?.price) / (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1)),
            documentNumber: document.documentNumber,
            documentType,
            approvalId: approval.id,
            quantityForApproval: (item?.receivedToday * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0
          }
        }), { transaction: t }),
        ]
        );

        if (documentType === documentTypes.qualityReport) {
          await Promise.all([models.StoreItems.bulkCreate(items?.filter(item => item.pendingQuantity).map(item => {
            const itemId = itemsMap.get(item.itemId) || null;
            const storeId = storesMap.get(rejectedStore) || null;
            return {
              storeId,
              itemId,
              quantity: settings?.['purchaseDocument'] == 'manual' ? 0 : (item.pendingQuantity * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0,
              status: 1,
              addedBy: createdBy,
              price: item?.price / (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1)),
              isRejected: true,
              documentNumber: document.documentNumber,
              approvalId: approval.id,
              quantityForApproval: (item.pendingQuantity * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0
            }
          })
          ),
          models.StockTransfer.bulkCreate(items?.filter(item => item.pendingQuantity).map(item => {
            const itemId = itemsMap.get(item.itemId) || null;
            const storeId = storesMap.get(rejectedStore) || null;
            return {
              transferNumber: generateTransferNumber(),
              fromStoreId: null,
              itemId,
              quantity: settings?.['purchaseDocument'] == 'manual' ? null : (item.pendingQuantity * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0,
              toStoreId: storeId,
              transferDate: new Date().toISOString(),
              transferredBy: createdBy,
              comment: '',
              companyId,
              price: item?.price / (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1)),
              documentNumber: document.documentNumber,
              documentType,
              isRejected: true,
              approvalId: approval.id,
              quantityForApproval: (item.pendingQuantity * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0
            }
          }), { transaction: t }),
          ]);
        }
      }

    }

    if (status && (documentType == documentTypes.salesReturn)) {
      const settings = await models.Settings.findOne({
        where: {
          companyId: Number(companyId)
        },
        raw: true,
        transaction: t
      });
      const approvalCount = await models.InventoryApproval.count({
        where: {
          companyId
        },
        transaction: t
      });
      const approval = await models.InventoryApproval.create({
        approvalId: `INA${approvalCount + 1}`,
        documentType,
        documentNumber,
        approvalStatus: settings?.['salesDocument'] == 'manual' ? 'Pending' : 'Auto Approved',
        requestedBy: createdBy,
        companyId: companyId,
        status: 1,
        approvedBy: null
      }, { transaction: t });
      message = settings?.['salesDocument'] == 'manual' ? 'inventory' : '';
      const existingItems = await models.Items.findAll({
        where: {
          companyId: Number(companyId),
          itemId: {
            [Op.in]: items.map(item => item.itemId)
          }
        },
        raw: true,
        transaction: t
      });
      const stores = await models.Store.findAll({
        where: {
          companyId: Number(companyId)
        },
        raw: true,
        transaction: t
      });
      const itemsMap = new Map(existingItems.map(existingItem => [existingItem.itemId, existingItem.id]));
      const storesMap = new Map(stores.map(store => [store.name, store.id]));
      await Promise.all([models.StoreItems.bulkCreate(items?.filter(item => item?.quantity).map(item => {
        const itemId = itemsMap.get(item.itemId) || null;
        const storeId = (!storeInItemLevel ? storesMap.get(store) : storesMap.get(item?.store)) || null;
        return {
          storeId,
          itemId,
          quantity: settings?.['salesDocument'] == 'manual' ? 0 : ((item?.quantity * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0),
          status: 1,
          addedBy: createdBy,
          price: item?.price / (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1)),
          documentNumber: document.documentNumber,
          approvalId: approval.id,
          quantityForApproval: (item?.quantity * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0
        }
      }), { transaction: t }
      ),
      models.StockTransfer.bulkCreate(items?.filter(item => item?.quantity).map(item => {
        const itemId = itemsMap.get(item.itemId) || null;
        const storeId = (!storeInItemLevel ? storesMap.get(store) : storesMap.get(item?.store)) || null;
        return {
          transferNumber: item?.transferNumber,
          fromStoreId: null,
          itemId,
          quantity: settings?.['salesDocument'] == 'manual' ? 0 : ((item?.quantity * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0),
          toStoreId: storeId,
          transferDate: new Date().toISOString(),
          transferredBy: createdBy,
          comment: '',
          companyId,
          price: item?.price / (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1)),
          documentNumber: document.documentNumber,
          documentType,
          approvalId: approval.id,
          quantityForApproval: (item?.quantity * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0
        }
      }), { transaction: t }),
      ]
      );
    }

    if (status && (documentType == "Purchase Invoice")) {
      const settings = await models.Settings.findOne({
        where: {
          companyId: Number(companyId)
        },
        raw: true,
        transaction: t
      });
      if (settings?.addStockOnPurchaseInvoice == 'true' && !purchaseOrderNumber) {
        const approvalCount = await models.InventoryApproval.count({
          where: {
            companyId
          },
          transaction: t
        });
        const approval = await models.InventoryApproval.create({
          approvalId: `INA${approvalCount + 1}`,
          documentType,
          documentNumber,
          approvalStatus: settings?.['purchaseDocument'] == 'manual' ? 'Pending' : 'Auto Approved',
          requestedBy: createdBy,
          companyId: companyId,
          status: 1,
          approvedBy: null
        }, { transaction: t });
        message = settings?.['purchaseDocument'] == 'manual' ? 'inventory' : '';
        const existingItems = await models.Items.findAll({
          where: {
            companyId: Number(companyId),
            itemId: {
              [Op.in]: items.map(item => item.itemId)
            }
          },
          raw: true,
          transaction: t
        });
        const stores = await models.Store.findAll({
          where: {
            companyId: Number(companyId)
          },
          raw: true,
          transaction: t
        });
        const itemsMap = new Map(existingItems.map(existingItem => [existingItem.itemId, existingItem.id]));
        const storesMap = new Map(stores.map(store => [store.name, store.id]));
        await Promise.all([models.StoreItems.bulkCreate(items?.filter(item => item?.quantity).map(item => {
          const itemId = itemsMap.get(item.itemId) || null;
          const storeId = (!storeInItemLevel ? storesMap.get(store) : storesMap.get(item?.store)) || null;
          return {
            storeId,
            itemId,
            quantity: settings?.['purchaseDocument'] == 'manual' ? 0 : ((item?.quantity * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0),
            status: 1,
            addedBy: createdBy,
            price: item?.price / (item?.conversionFactor || 1),
            documentNumber: document.documentNumber,
            approvalId: approval.id,
            quantityForApproval: (item?.quantity * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0
          }
        }), { transaction: t }
        ),
        models.StockTransfer.bulkCreate(items?.filter(item => item?.quantity).map(item => {
          const itemId = itemsMap.get(item.itemId) || null;
          const storeId = (!storeInItemLevel ? storesMap.get(store) : storesMap.get(item?.store)) || null;
          return {
            transferNumber: item?.transferNumber,
            fromStoreId: null,
            itemId,
            quantity: settings?.['purchaseDocument'] == 'manual' ? 0 : ((item?.quantity * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0),
            toStoreId: storeId,
            transferDate: new Date().toISOString(),
            transferredBy: createdBy,
            comment: '',
            companyId,
            price: item?.price / (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1)),
            documentNumber: document.documentNumber,
            documentType,
            approvalId: approval.id,
            quantityForApproval: (item?.quantity * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0
          }
        })),
        ]
        );
      }
    }

    if (status && ((documentType === documentTypes.invoice && reduceStockOnIV === "true") || (documentType === documentTypes.deliveryChallan && reduceStockOnDC === "true"))) {

      const settings = await models.Settings.findOne({
        where: {
          companyId: Number(companyId)
        },
        raw: true
      });
      const approvalCount = await models.InventoryApproval.count({
        where: {
          companyId
        }
      });
      const approval = await models.InventoryApproval.create({
        approvalId: `INA${approvalCount + 1}`,
        documentType,
        documentNumber,
        approvalStatus: settings?.['salesDocument'] == 'manual' ? 'Pending' : 'Auto Approved',
        requestedBy: createdBy,
        companyId: companyId,
        status: 1,
        approvedBy: null
      });
      message = settings?.['salesDocument'] == 'manual' ? 'inventory' : ''
      for (const element of items) {
        const storeId = await models.Store.findOne({
          where: {
            name: !storeInItemLevel ? store : element.store,
            companyId
          },
          transaction: t
        });
        if (settings?.['salesDocument'] != 'manual') {
          let price = 0;
          let remainingQuantity = (element.quantity * (element?.conversionFactor || 1));
          const item = await models.Items.findOne({
            where: {
              itemId: element.itemId,
              companyId
            },
            transaction: t
          });
          const existingStock = await models.StoreItems.findAll({
            where: { storeId: storeId.id, itemId: item.id },
            order: [['createdAt', 'ASC']],
            transaction: t
          });
          for (const stock of existingStock) {
            if (remainingQuantity <= 0) break;
            if (stock.quantity <= 0) continue;
            const deductQty = Math.min(stock.quantity, remainingQuantity);
            remainingQuantity -= deductQty;

            await models.StoreItems.update(
              { quantity: (stock.quantity - deductQty) },
              { where: { id: stock.id }, transaction: t }
            );
            await models.StockTransfer.create({
              transferNumber: element.transferNumber,
              fromStoreId: storeId.id || null,
              itemId: item.id,
              quantity: deductQty * -1,
              toStoreId: null,
              transferDate: new Date().toISOString(),
              transferredBy: createdBy,
              comment: '',
              companyId,
              price: element.price / (element.conversionFactor || 1),
              documentNumber: document.documentNumber,
              documentType,
              actualPrice: stock.price,
              approvalId: approval.id,
              quantityForApproval: element.quantity
            }, { transaction: t });
            price += (stock.price * deductQty);
          }
        }
        else {
          const item = await models.Items.findOne({
            where: {
              itemId: element.itemId,
              companyId
            },
            transaction: t
          });
          await models.StockTransfer.create({
            transferNumber: element.transferNumber,
            fromStoreId: storeId.id || null,
            itemId: item.id,
            quantity: null,
            toStoreId: null,
            transferDate: new Date().toISOString(),
            transferredBy: createdBy,
            comment: '',
            companyId,
            price: element.price / (element.conversionFactor || 1),
            documentNumber: document.documentNumber,
            documentType,
            actualPrice: element.price / (element.conversionFactor || 1),
            approvalId: approval.id,
            quantityForApproval: element.quantity * (element?.conversionFactor || 1)
          }, { transaction: t });
        }
      }
    }

    if (status && documentType == documentTypes.purchaseReturn) {

      const settings = await models.Settings.findOne({
        where: {
          companyId: Number(companyId)
        },
        raw: true,
        transaction: t
      });
      const approvalCount = await models.InventoryApproval.count({
        where: {
          companyId
        },
        transaction: t
      });
      const approval = await models.InventoryApproval.create({
        approvalId: `INA${approvalCount + 1}`,
        documentType,
        documentNumber,
        approvalStatus: settings?.['purchaseDocument'] == 'manual' ? 'Pending' : 'Auto Approved',
        requestedBy: createdBy,
        companyId: companyId,
        status: 1,
        approvedBy: null
      }, { transaction: t });
      message = settings?.['purchaseDocument'] == 'manual' ? 'inventory' : ''
      for (const element of items) {
        const storeId = await models.Store.findOne({
          where: {
            name: !storeInItemLevel ? store : element.store,
            companyId
          },
          transaction: t
        });
        if (settings?.['purchaseDocument'] != 'manual') {
          let price = 0;
          let remainingQuantity = (element.quantity * (element?.conversionFactor || 1));
          const item = await models.Items.findOne({
            where: {
              itemId: element.itemId,
              companyId
            },
            transaction: t
          });
          const existingStock = await models.StoreItems.findAll({
            where: { storeId: storeId.id, itemId: item.id },
            order: [['createdAt', 'ASC']],
            transaction: t
          });
          for (const stock of existingStock) {
            if (remainingQuantity <= 0) break;
            if (stock.quantity <= 0) continue;
            const deductQty = Math.min(stock.quantity, remainingQuantity);
            remainingQuantity -= deductQty;

            await models.StoreItems.update(
              { quantity: (stock.quantity - deductQty) },
              { where: { id: stock.id }, transaction: t }
            );
            await models.StockTransfer.create({
              transferNumber: element.transferNumber,
              fromStoreId: storeId.id || null,
              itemId: item.id,
              quantity: deductQty * -1,
              toStoreId: null,
              transferDate: new Date().toISOString(),
              transferredBy: createdBy,
              comment: '',
              companyId,
              price: element.price / (element.conversionFactor || 1),
              documentNumber: document.documentNumber,
              documentType,
              actualPrice: stock.price,
              approvalId: approval.id,
              quantityForApproval: element.quantity
            }, { transaction: t });
            price += (stock.price * deductQty);
          }
        }
        else {
          const item = await models.Items.findOne({
            where: {
              itemId: element.itemId,
              companyId
            },
            transaction: t
          });
          await models.StockTransfer.create({
            transferNumber: element.transferNumber,
            fromStoreId: storeId.id || null,
            itemId: item.id,
            quantity: null,
            toStoreId: null,
            transferDate: new Date().toISOString(),
            transferredBy: createdBy,
            comment: '',
            companyId,
            price: element.price / (element.conversionFactor || 1),
            documentNumber: document.documentNumber,
            documentType,
            actualPrice: element.price / (element.conversionFactor || 1),
            approvalId: approval.id,
            quantityForApproval: element.quantity * (element?.conversionFactor || 1)
          }, { transaction: t });
        }
      }
    }

    // RFQ

    if (status && (documentType === "Request for Quotation" || documentType === "Request For Quotation")) {
      try {
        const companyList = Array.isArray(companies) && companies.length > 0
          ? companies
          : (Array.isArray(req.body?.rfqCompanies) ? req.body.rfqCompanies : []);

        const targetCompanies = await models.BuyerSupplier.findAll({
          where: {
            companyId: document.companyId,
            [Op.or]: [
              { companyName: { [Op.in]: companyList } },
              { id: { [Op.in]: companyList.filter(c => typeof c === 'number' || (!isNaN(Number(c)) && typeof c === 'string')) } }
            ]
          },
          transaction: t
        });

        if (targetCompanies && targetCompanies.length > 0) {
          // Fetch issuer company and user details
          const issuerUser = await models.Users.findOne({
            where: { id: Number(createdBy) },
            transaction: t
          });

          // Fetch sender email credentials
          const emailCredential = await models.EMailCredential.findOne({
            where: { userId: Number(createdBy) },
            transaction: t
          });

          const user = process.env.SMTP_USER;
          const pass = process.env.SMTP_PASS;
          const from = process.env.SMTP_USER;

          let transporter = null;
          if (user && pass && process.env.SMTP_HOST) {
            transporter = nodemailer.createTransport({
              host: process.env.SMTP_HOST,
              port: parseInt(process.env.SMTP_PORT || 587, 10),
              secure: process.env.SMTP_PORT == 465,
              auth: {
                user: user,
                pass: pass
              },
              name: user.includes("@") ? user.split("@")[1] : undefined,
              tls: {
                rejectUnauthorized: false
              }
            });
          }

          const issuer = {
            companyName: issuerUser?.companyName || document.supplierName || 'Company',
            pan: issuerUser?.pan,
            gstNumber: document.supplierGSTNumber || issuerUser?.gstNumber,
            contactNo: issuerUser?.contactNo || document.supplierContactNo,
            email: issuerUser?.email || document.supplierEmail || from,
            billingAddress: document.supplierBillingAddress
          };

          // Generate RFQ PDF buffer matching previewdocument.tsx & documentslicer.tsx
          const pdfBuffer = await generateRfqPdf({
            document,
            items: items || [],
            issuer,
            termsCondition: req.body?.termsCondition || termsCondition || companyTermsCondition?.termsCondition || [],
            additionalDetails: document.additionalDetails || req.body?.additionalDetails || additionalDetails || ''
          });

          const docNumber = document.documentNumber || 'RFQ';
          const deadlineStr = submissionDeadline ? formatDate(submissionDeadline) : '';
          const issuerName = issuer.companyName;

          for (const company of targetCompanies) {
            const recipientEmail = company.companyEmail || company.email;
            if (!recipientEmail) {
              console.warn(`[RFQ] No email found for company: ${company.companyName}`);
              continue;
            }

            if (!transporter) {
              console.warn(`[RFQ] SMTP transporter not configured. Cannot send email to ${recipientEmail}`);
              continue;
            }

            const companyName = company.companyName || company.name || 'Vendor';
            const subject = `Request for Quotation - ${docNumber}`;
            const htmlContent = `
              <p>Dear <strong>${companyName}</strong>,</p>
              <p>Greetings from <strong>${issuerName}</strong>.</p>
              <p>Please find attached our Request for Quotation (<strong>${docNumber}</strong>) for your review.</p>
              <p>Kindly provide your best competitive quotation including item pricing, applicable taxes (GST), delivery schedule, and payment terms${deadlineStr ? ` on or before <strong>${deadlineStr}</strong>` : ''}.</p>
              <p>If you require any clarification or additional details, please feel free to reach out to us.</p>
              <br/>
              <p>Best regards,<br/>
              <strong>${issuerName}</strong><br/>
              ${issuer.contactNo ? `Contact: ${issuer.contactNo}<br/>` : ''}
              ${from ? `Email: ${from}` : ''}
              </p>
              <div style="display: flex; align-items: center; margin: 10px 0;">
                <a href="https://easemargin.com" target="_blank" style="text-decoration:none; color: inherit; display:flex; align-items:center;">
                  Powered By 
                  <img src="https://teststaging.easemargin.com/uploads/1750521347467-ease%20logo.png" 
                       style="width:90px; height:16px; object-fit:contain; margin-left:5px;" />
                </a>
              </div>
            `;

            try {
              await transporter.sendMail({
                from: from,
                to: recipientEmail,
                subject: subject,
                html: htmlContent,
                attachments: [
                  {
                    filename: `${docNumber}.pdf`,
                    content: pdfBuffer,
                    contentType: 'application/pdf'
                  }
                ]
              });
              console.log(`[RFQ] Quotation email sent successfully to ${companyName} (${recipientEmail})`);
            } catch (mailError) {
              console.error(`[RFQ] Failed to send email to ${recipientEmail}:`, mailError.message);
            }
          }
        }
      } catch (rfqError) {
        console.error('[RFQ] Error generating or sending RFQ quotation emails:', rfqError);
      }
    }

    if (status && documentType === documentTypes.salesReturn && orderConfirmationNumber) {
      const orderConfirmationNumbers = orderConfirmationNumber.split(',').map(num => num.trim()).filter(Boolean);
      const salesOrders = await models.Documents.findAll({
        where: {
          companyId,
          documentNumber: {
            [Op.in]: orderConfirmationNumbers
          }
        },
        attributes: ['status', 'id', 'documentNumber'],
        transaction: t
      });
      const salesItems = await models.DocumentItems.findAll({
        where: {
          companyId,
          documentNumber: {
            [Op.in]: orderConfirmationNumbers
          }
        },
        raw: true,
        attributes: ['quantity', 'itemId', 'uniqueId'],
        transaction: t
      });
      const salesItemsMap = salesItems.reduce((acc, curr) => {
        const key = curr?.uniqueId || curr.itemId;
        acc[key] = (acc[key] || 0) + curr.quantity;
        return acc;
      }, {});
      const previousSalesReturn = await models.Documents.findAll({
        where: {
          companyId,
          documentType: 'Sales Return',
          status: {
            [Op.notIn]: [0, 2]
          }
        },
        raw: true,
        attributes: ['documentNumber', 'orderConfirmationNumber'],
        transaction: t
      });
      const filteredPreviousReturns = previousSalesReturn.filter(doc => {
        if (!doc.orderConfirmationNumber) return false;
        const docNums = doc.orderConfirmationNumber.split(',').map(num => num.trim()).filter(Boolean);
        return docNums.some(num => orderConfirmationNumbers.includes(num));
      });
      const previousSalesReturnItems = await models.DocumentItems.findAll({
        where: {
          documentNumber: {
            [Op.in]: filteredPreviousReturns.map(doc => doc.documentNumber)
          },
          companyId,
        },
        raw: true,
        attributes: ['quantity', 'itemId', 'uniqueId'],
        transaction: t
      });
      const previousSalesReturnItemsMap = previousSalesReturnItems.reduce((acc, curr) => {
        const key = curr?.uniqueId || curr.itemId;
        acc[key] = (acc[key] || 0) + curr.quantity;
        return acc;
      }, {});
      let partial = false;

      for (const key of Object.keys(salesItemsMap)) {
        if (salesItemsMap[key] > ((previousSalesReturnItemsMap?.[key] || 0))) {
          partial = true;
          console.log(key, 'mapmapmap')
          break;
        }
      }
      for (const salesOrder of salesOrders) {
        let status = 1;
        if (salesOrder.status == 10) {
          status = !partial ? 37 : 33;
        }
        else if (salesOrder.status == 11 || salesOrder.status == 34) {
          status = !partial ? 38 : 34;
        }
        else if (salesOrder.status == 12 || salesOrder.status == 35) {
          status = !partial ? 39 : 35;
        }
        else if (salesOrder.status == 13 || salesOrder.status == 36) {
          status = !partial ? 40 : 36;
        }
        else if (salesOrder.status == 19 || salesOrder.status == 41) {
          status = !partial ? 45 : 41;
        }
        else if (salesOrder.status == 20 || salesOrder.status == 42) {
          status = !partial ? 46 : 42;
        }
        else if (salesOrder.status == 21 || salesOrder.status == 43) {
          status = !partial ? 47 : 43;
        }
        else if (salesOrder.status == 22 || salesOrder.status == 44) {
          status = !partial ? 48 : 44;
        }
        await salesOrder.update({ status }, { transaction: t });
      }
    }

    if (status && documentType === documentTypes.goodsReceive) {
      // find purchase order against grn
      const purchase_order = await models.Documents.findOne({
        where: {
          documentNumber: purchaseOrderNumber,
          companyId
        },
        transaction: t
      });

      if (purchase_order && purchase_order.indent_number) {
        const indent_numbers = purchase_order.indent_number.split(",");
        for (const ind_number of indent_numbers) {
          // find purchse request against purchase order
          const purchase_request = await models.Documents.findOne({
            where: {
              companyId,
              documentNumber: ind_number
            },
            transaction: t
          });

          // if purchase request status is 14 or 15 then directly update the status to 15
          if (purchase_request.status == 14 || purchase_request.status == 15) {
            await purchase_request.update({
              status: 15
            }, { transaction: t });
          }
          else {
            // find all purchase orders against same purchase request 
            const purchase_orders = await models.Documents.findAll({
              where: {
                companyId,
                indent_number: ind_number
              },
              transaction: t
            });

            // iterate through all purchase orders
            for (const purchase_order of purchase_orders) {
              // find latest grn against evvery purchase order
              const latest_grn = await models.Documents.findOne({
                where: {
                  companyId,
                  documentType,
                  purchaseOrderNumber: purchase_order.documentNumber
                },
                order: [['createdAt', 'DESC']],
                transaction: t
              });

              let isBreak = false;
              // if latest grn is not found then directly update the status to 17 and break all loops
              if (!latest_grn) {
                await purchase_request.update({
                  status: 17
                }, { transaction: t });
                break;
              }
              else {
                // find all grnItems against latest grn 
                const grnsItems = await models.DocumentItems.findAll({
                  where: {
                    documentNumber: latest_grn.documentNumber,
                    companyId
                  },
                  transaction: t
                });
                // iterate through all grns
                for (const grn of grnsItems) {
                  // any one grn items is partially received update purchase request status to 17 and break all loops
                  if ((showUnits == 0 ? grn.auQuantity : grn.quantity) < grn.receivedQuantity) {
                    await purchase_request.update({
                      status: 17
                    }, { transaction: t });
                    isBreak = true;
                    break;
                  }
                }
              }
              if (isBreak) break;
            }
            // if all purchase orders against purchase request have received full quantity then update purchase request status to 18
            await purchase_request.update({
              status: 18
            }, { transaction: t });
          }

        }
      }
    }

    if (status && (documentType === documentTypes.serviceChallan || documentType == 'Service Confirmation Challan')) {

      const settings = await models.Settings.findOne({
        where: {
          companyId: Number(companyId)
        },
        raw: true,
        transaction: t
      });
      const approvalCount = await models.InventoryApproval.count({
        where: {
          companyId
        },
        transaction: t
      });
      const approval = await models.InventoryApproval.create({
        approvalId: `INA${approvalCount + 1}`,
        documentType,
        documentNumber,
        approvalStatus: settings?.['serviceDocument'] == 'manual' ? 'Pending' : 'Auto Approved',
        requestedBy: createdBy,
        companyId: companyId,
        status: 1,
        approvedBy: null
      }, { transaction: t });
      message = settings?.['serviceDocument'] == 'manual' ? 'inventory' : ''
      for (const element of items) {
        const storeId = await models.Store.findOne({
          where: {
            name: !storeInItemLevel ? store : element.store,
            companyId
          },
          transaction: t
        });
        let price = 0;
        let remainingQuantity = (element.quantity * (element?.conversionFactor || 1));

        if (settings?.['serviceDocument'] != 'manual') {
          const item = await models.Items.findOne({
            where: {
              itemId: element.itemId,
              companyId
            },
            transaction: t
          });
          const existingStock = await models.StoreItems.findAll({
            where: { storeId: storeId?.id, itemId: item?.id },
            order: [['createdAt', 'ASC']],
            transaction: t
          });
          for (const stock of existingStock) {
            if (remainingQuantity <= 0) break;
            if (stock.quantity <= 0) continue;
            const deductQty = Math.min(stock.quantity, remainingQuantity);
            remainingQuantity -= deductQty;

            await models.StoreItems.update(
              { quantity: (stock.quantity - deductQty) },
              { where: { id: stock.id }, transaction: t }
            );
            await models.StockTransfer.create({
              transferNumber: element.transferNumber,
              fromStoreId: storeId.id || null,
              itemId: item.id,
              quantity: deductQty * -1,
              toStoreId: null,
              transferDate: new Date().toISOString(),
              transferredBy: createdBy,
              comment: '',
              companyId,
              price: element.price / (element.conversionFactor || 1),
              documentNumber: document.documentNumber,
              documentType,
              actualPrice: stock.price,
              approvalId: approval.id,
              quantityForApproval: (element.quantity * (element?.conversionFactor || 1))
            }, { transaction: t });
            price += (stock.price * deductQty);
          }
        } else {
          const item = await models.Items.findOne({
            where: {
              itemId: element.itemId,
              companyId
            },
            transaction: t
          });
          await models.StockTransfer.create({
            transferNumber: element.transferNumber,
            fromStoreId: storeId.id || null,
            itemId: item.id,
            quantity: null,
            toStoreId: null,
            transferDate: new Date().toISOString(),
            transferredBy: createdBy,
            comment: '',
            companyId,
            price: element.price / (element.conversionFactor || 1),
            documentNumber: document.documentNumber,
            documentType,
            actualPrice: element.price / (element.conversionFactor || 1),
            approvalId: approval.id,
            quantityForApproval: element.quantity * (element?.conversionFactor || 1)
          });
        }
      }
    }

    if (status && (documentType === documentTypes.serviceGrn || documentType === documentTypes.serviceQr)) {
      const serviceChallan = await models.Documents.findOne({
        where: {
          companyId,
          documentNumber: challan_number,
          documentType: documentTypes.serviceChallan
        },
        transaction: t
      });

      if (serviceChallan && (serviceChallan.addStockOn === 'GRN' || documentType === documentTypes.serviceQr)) {
        let finishedGood = null;
        if (serviceOrderNumber) {
          const production = await models.Production.findOne({
            where: {
              serviceOrderNumber,
              companyId: Number(companyId)
            },
            transaction: t
          });
          if (production) {
            finishedGood = await models.ProductionFinishedGoods.findOne({
              where: {
                productionId: production.id
              },
              transaction: t
            });
          }
        }
        documentType === documentTypes.serviceGrn && await models.Documents.update({ addStockOn: 'GRN' },
          {
            where: {
              documentNumber,
              companyId
            },
            transaction: t
          });
        const settings = await models.Settings.findOne({
          where: {
            companyId: Number(companyId)
          },
          raw: true,
          transaction: t
        });
        const approvalCount = await models.InventoryApproval.count({
          where: {
            companyId
          },
          transaction: t
        });
        const approval = await models.InventoryApproval.create({
          approvalId: `INA${approvalCount + 1}`,
          documentType,
          documentNumber,
          approvalStatus: settings?.['serviceDocument'] == 'manual' ? 'Pending' : 'Auto Approved',
          requestedBy: createdBy,
          companyId: companyId,
          status: 1,
          approvedBy: null
        }, { transaction: t });
        message = settings?.['serviceDocument'] == 'manual' ? 'inventory' : ''
        const existingItems = await models.Items.findAll({ where: { companyId: Number(companyId) }, transaction: t });
        const stores = await models.Store.findAll({ where: { companyId: Number(companyId) }, transaction: t });
        const itemsMap = new Map(existingItems.map(existingItem => [existingItem.itemId, existingItem.id]));
        const storesMap = new Map(stores.map(store => [store.name, store.id]));

        await Promise.all([models.StoreItems.bulkCreate(items?.filter(item => item?.receivedToday).map(item => {
          const itemId = itemsMap.get(item.itemId) || null;
          const storeId = (!storeInItemLevel ? storesMap.get(store) : storesMap.get(item?.store)) || null;
          return {
            storeId,
            itemId,
            quantity: settings?.['serviceDocument'] == 'manual' ? 0 : (item?.receivedToday * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0,
            status: 1,
            addedBy: createdBy,
            price: (!finishedGood ? item?.price : (finishedGood.cost || 0) / finishedGood.quantity) / (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1)),
            documentNumber: document.documentNumber,
            approvalId: approval.id,
            quantityForApproval: (item?.receivedToday * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0
          }
        })
        ),
        models.StockTransfer.bulkCreate(items?.filter(item => item?.receivedToday).map(item => {
          const itemId = itemsMap.get(item.itemId) || null;
          const storeId = (!storeInItemLevel ? storesMap.get(store) : storesMap.get(item?.store)) || null;
          return {
            transferNumber: item?.transferNumber,
            fromStoreId: null,
            itemId,
            quantity: settings?.['serviceDocument'] == 'manual' ? null : (item?.receivedToday * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0,
            toStoreId: storeId,
            transferDate: new Date().toISOString(),
            transferredBy: createdBy,
            comment: '',
            companyId,
            price: (!finishedGood ? item?.price : (finishedGood.cost || 0) / finishedGood.quantity) / (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1)),
            documentNumber: document.documentNumber,
            documentType,
            approvalId: approval.id,
            quantityForApproval: (item?.receivedToday * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0
          }
        })),
        ]
        );

        if (documentType === documentTypes.serviceQr) {
          await Promise.all([models.StoreItems.bulkCreate(items?.filter(item => item.pendingQuantity).map(item => {
            const itemId = itemsMap.get(item.itemId) || null;
            const storeId = storesMap.get(rejectedStore) || null;
            return {
              storeId,
              itemId,
              quantity: settings?.['serviceDocument'] == 'manual' ? 0 : (item.pendingQuantity * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0,
              status: 1,
              addedBy: createdBy,
              price: item?.price / (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1)),
              isRejected: true,
              documentNumber: document.documentNumber,
              approvalId: approval.id,
              quantityForApproval: (item.pendingQuantity * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0
            }
          })
          ),
          models.StockTransfer.bulkCreate(items?.filter(item => item.pendingQuantity).map(item => {
            const itemId = itemsMap.get(item.itemId) || null;
            const storeId = storesMap.get(rejectedStore) || null;
            return {
              transferNumber: generateTransferNumber(),
              fromStoreId: null,
              itemId,
              quantity: settings?.['serviceDocument'] == 'manual' ? 0 : (item.pendingQuantity * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0,
              toStoreId: storeId,
              transferDate: new Date().toISOString(),
              transferredBy: createdBy,
              comment: '',
              companyId,
              price: item?.price / (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1)),
              documentNumber: document.documentNumber,
              documentType,
              isRejected: true,
              approvalId: approval.id,
              quantityForApproval: (item.pendingQuantity * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0
            }
          })),
          ]);
        }
      }
    }

    if (status && (documentType === documentTypes.debitNote || documentType === documentTypes.creditNote) && invoiceNumber) {
      const invoice = await models.Documents.findOne({
        where: {
          companyId,
          documentNumber: invoiceNumber
        },
        transaction: t
      });
      const total = items?.reduce((acc, curr) => acc + (curr?.totalAfterTax || 0), 0);
      if (invoice) {
        if (documentType === documentTypes.creditNote) {
          await invoice.update({
            creditSetOff: Number(invoice.creditSetOff || 0) + Number(total)
          }, { transaction: t });
        } else {
          await invoice.update({
            debitSetOff: Number(invoice.debitSetOff || 0) + Number(total)
          }, { transaction: t });
        }
      }
    }

    if (status && productionId && documentType === 'Service Order') {
      await models.Production.update({ serviceOrderNumber: documentNumber }, {
        where: {
          id: Number(productionId)
        },
        transaction: t
      });
    }

    if (status && documentType === "Service Order") {
      const production = await models.Production.findOne({
        where: {
          companyId: Number(companyId),
          serviceOrderNumber: documentNumber
        },
        raw: true,
        transaction: t
      });

      if (production) {
        let cost = items?.reduce((acc, curr) => {
          acc += Number(curr?.totalAfterTax || 0)
          return acc;
        }, 0);

        if (Array.isArray(additionalCharges)) {
          for (const element of additionalCharges) {
            cost += Number(element.total || 0);
          }
        }
        const finishedGood = await models.ProductionFinishedGoods.findOne({
          where: {
            productionId: production.id
          },
          transaction: t
        });
        await finishedGood.update({ cost: ((finishedGood.cost || 0) + cost) }, { transaction: t });
      }
    }

    if (status && documentType === "Service Challan" && serviceOrderNumber) {
      const production = await models.Production.findOne({
        where: {
          companyId: Number(companyId),
          serviceOrderNumber: serviceOrderNumber
        },
        raw: true,
        transaction: t
      });
      if (production) {
        const itemsMap = items?.reduce((acc, curr) => {
          acc[curr.itemId] = curr.quantity;
          return acc;
        }, {});
        let cost = 0;
        const itemsPriceMap = items?.reduce((acc, curr) => {
          acc[curr.itemId] = curr.price;
          cost += Number(curr?.totalAfterTax || 0)
          return acc;
        }, {});

        if (Array.isArray(additionalCharges)) {
          for (const element of additionalCharges) {
            cost += Number(element.total || 0);
          }
        }

        const productionRawMaterial = await models.ProductionRawMaterials.findAll({
          where: {
            productionId: production.id
          },
          transaction: t
        });
        for (const element of productionRawMaterial) {
          if (itemsMap[element.itemId]) {
            await element.update({
              consumedQuantity: (element.consumedQuantity || 0) + Number(itemsMap[element.itemId]),
              averagePrice: (element?.averagePrice || 0) + (Number(itemsMap[element.itemId]) * itemsPriceMap[element.itemId])
            }, { transaction: t });
          }
        }
        const finishedGood = await models.ProductionFinishedGoods.findOne({
          where: {
            productionId: production.id
          },
          transaction: t
        });
        await finishedGood.update({ cost: ((finishedGood.cost || 0) + cost) }, { transaction: t });
      }

    }

    if (status && (documentType === 'Service Grn' || documentType === 'Service Qr') && serviceOrderNumber) {
      const serviceChallan = await models.Documents.findOne({
        where: {
          companyId,
          documentNumber: challan_number,
          documentType: documentTypes.serviceChallan
        },
        transaction: t
      });
      const production = await models.Production.findOne({
        where: {
          companyId: Number(companyId),
          serviceOrderNumber: serviceOrderNumber
        },
        transaction: t
      });
      if (production && serviceChallan) {
        const finishedGoods = await models.ProductionFinishedGoods.findAll({
          where: {
            productionId: production.id
          },
          transaction: t
        });
        for (const element of finishedGoods) {
          if (documentType === 'Service Grn') {
            await element.update({
              producedQuantity: (element.producedQuantity || 0) + items[0].receivedToday,
              passedQuantity: (element.passedQuantity || 0) + Number(serviceChallan.addStockOn === 'GRN' ? items[0].receivedToday : 0),
            }, { transaction: t });
          } else {
            await element.update({
              // producedQuantity: (element?.producedQuantity || 0) + Number(items[0].receivedToday || 0),
              passedQuantity: (element?.passedQuantity || 0) + Number(items[0].receivedToday),
              rejectQuantity: (element?.rejectQuantity || 0) + Number(items[0].pendingQuantity)
            }, { transaction: t });
          }
          if (element.passedQuantity >= element.quantity) {
            await production.update({ status: 4 }, { transaction: t });
          }
        }
      }
    }

    if (status && (documentType == documentTypes.stockTransferDeliveryChallan)) {
      const existingItems = await models.Items.findAll({
        where: {
          companyId,
          itemId: {
            [Op.in]: items.map(item => item.itemId)
          }
        },
        attributes: ['id', 'itemId'],
        raw: true,
        transaction: t
      });

      const itemsMap = existingItems.reduce((acc, curr) => {
        acc[curr.itemId] = curr.id;
        return acc;
      }, {});

      const fromStore = await models.Store.findOne({
        where: {
          companyId,
          name: store
        },
        transaction: t
      });
      const rejectStore = await models.Store.findOne({
        where: {
          companyId,
          name: rejectedStore
        },
        transaction: t
      });
      const settings = await models.Settings.findOne({
        where: {
          companyId: Number(companyId)
        },
        raw: true
      });
      const approvalCount = await models.InventoryApproval.count({
        where: {
          companyId
        }
      });
      const approval = await models.InventoryApproval.create({
        approvalId: `INA${approvalCount + 1}`,
        documentType: 'Stock Transfer',
        documentNumber,
        approvalStatus: settings?.['stockTransfer'] == 'manual' ? 'Pending' : 'Auto Approved',
        requestedBy: createdBy,
        companyId: companyId,
        status: 1,
        approvedBy: null
      });
      message = settings?.['stockTransfer'] == 'manual' ? 'inventory' : ''
      for (const element of items) {
        let remainingQuantity = element.quantity;
        const existingStock = await models.StoreItems.findAll({
          where: { storeId: fromStore.id, itemId: itemsMap[element.itemId], isRejected: (element?.isRejected || false) },
          order: [['createdAt', 'ASC']],
          transaction: t
        });
        if (settings?.['stockTransfer'] != 'manual') {
          for (const stock of existingStock) {
            if (remainingQuantity <= 0) break;
            if (stock.quantity <= 0) continue;
            const deductQty = Math.min(stock.quantity, remainingQuantity);
            remainingQuantity -= deductQty;

            // Reduce quantity from source store
            await models.StoreItems.update(
              { quantity: (stock.quantity - deductQty) },
              { where: { id: stock.id }, transaction: t }
            );

            await models.StockTransfer.create({
              transferNumber: generateTransferNumber(),
              fromStoreId: fromStore?.id,
              itemId: itemsMap[element.itemId],
              quantity: deductQty,
              toStoreId: rejectStore.id,
              transferDate: new Date().toISOString(),
              transferredBy: createdBy,
              companyId,
              price: stock.price,
              isRejected: element?.toReject || false,
              approvalId: approval.id,
              quantityForApproval: element.quantity
            }, { transaction: t });

            if (element.isRejected != element.toReject) {
              await models.StockTransfer.create({
                transferNumber: generateTransferNumber(),
                fromStoreId: fromStore?.id,
                itemId: itemsMap[element.itemId],
                quantity: deductQty,
                toStoreId: rejectStore.id,
                transferDate: new Date().toISOString(),
                transferredBy: createdBy,
                companyId,
                price: stock.price,
                isRejected: element?.isRejected || false,
                // approvalId: approval.id,
                // quantityForApproval: element.quantity
              }, { transaction: t });
            }

            await models.StoreItems.create({
              storeId: rejectStore.id,
              itemId: itemsMap[element.itemId],
              quantity: deductQty,
              status: 1,
              addedBy: companyId,
              price: stock.price,
              isRejected: element?.toReject || false,
              // approvalId: approval.id,
              // quantityForApproval: deductQty
            }, { transaction: t });
          }
        } else {
          await models.StockTransfer.create({
            transferNumber: generateTransferNumber(),
            fromStoreId: fromStore?.id,
            itemId: itemsMap[element.itemId],
            quantity: null,
            toStoreId: rejectStore.id,
            transferDate: new Date().toISOString(),
            transferredBy: createdBy,
            companyId,
            isRejected: element?.toReject || false,
            approvalId: approval.id,
            quantityForApproval: remainingQuantity,
            toReject: element?.toReject || false
          }, { transaction: t });
        }
      }
    }

    if (status && (documentType === 'Service Confirmation Grn' || documentType === 'Service Confirmation Qr')) {
      await models.DocumentItems.create({
        documentNumber,
        companyId: companyId,
        itemId: finishedGood.itemId,
        itemName: finishedGood.itemName,
        UOM: finishedGood.uom,
        type: 'Finished Good',
        quantity: finishedGood.quantity,
        tax: finishedGood?.tax,
        taxType: finishedGood?.taxType,
        price: finishedGood?.price,
        totalBeforeTax: finishedGood?.totalBeforeTax,
        totalTax: finishedGood?.totalTax,
        totalAfterTax: finishedGood?.totalAfterTax,
        category: finishedGood?.category,
        uniqueId: crypto.randomUUID(),
      }, { transaction: t });
      if (addStockOn === 'GRN' || documentType === 'Service Confirmation Qr') {
        const settings = await models.Settings.findOne({
          where: {
            companyId: Number(companyId)
          },
          raw: true,
          transaction: t
        });
        const approvalCount = await models.InventoryApproval.count({
          where: {
            companyId
          },
          transaction: t
        });
        const approval = await models.InventoryApproval.create({
          approvalId: `INA${approvalCount + 1}`,
          documentType,
          documentNumber,
          approvalStatus: settings?.['serviceDocument'] == 'manual' ? 'Pending' : 'Auto Approved',
          requestedBy: createdBy,
          companyId: companyId,
          status: 1,
          approvedBy: null
        }, { transaction: t });
        message = settings?.['serviceDocument'] == 'manual' ? 'inventory' : ''
        const existingItems = await models.Items.findAll({ where: { companyId: Number(companyId) }, transaction: t });
        const stores = await models.Store.findAll({ where: { companyId: Number(companyId) }, transaction: t });
        const itemsMap = new Map(existingItems.map(existingItem => [existingItem.itemId, existingItem.id]));
        const storesMap = new Map(stores.map(store => [store.name, store.id]));

        await Promise.all([models.StoreItems.bulkCreate(items?.filter(item => item?.receivedToday && item.type != 'Finished Good').map(item => {
          const itemId = itemsMap.get(item.itemId) || null;
          const storeId = (!storeInItemLevel ? storesMap.get(store) : storesMap.get(item?.store)) || null;
          return {
            storeId,
            itemId,
            quantity: settings?.['serviceDocument'] == 'manual' ? 0 : (item?.receivedToday * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0,
            status: 1,
            addedBy: createdBy,
            price: item?.price / (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1)),
            documentNumber: document.documentNumber,
            approvalId: approval.id,
            quantityForApproval: (item?.receivedToday * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0
          }
        }), { transaction: t }
        ),
        models.StockTransfer.bulkCreate(items?.filter(item => item?.receivedToday && item.type != 'Finished Good').map(item => {
          const itemId = itemsMap.get(item.itemId) || null;
          const storeId = (!storeInItemLevel ? storesMap.get(store) : storesMap.get(item?.store)) || null;
          return {
            transferNumber: item?.transferNumber,
            fromStoreId: null,
            itemId,
            quantity: settings?.['serviceDocument'] == 'manual' ? null : (item?.receivedToday * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0,
            toStoreId: storeId,
            transferDate: new Date().toISOString(),
            transferredBy: createdBy,
            comment: '',
            companyId,
            price: item?.price / (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1)),
            documentNumber: document.documentNumber,
            documentType,
            approvalId: approval.id,
            quantityForApproval: (item?.receivedToday * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0
          }
        }), { transaction: t }),
        ]
        );

        if (documentType === 'Service Confirmation Qr') {
          await Promise.all([models.StoreItems.bulkCreate(items?.filter(item => item.pendingQuantity && item.type != 'Finished Good').map(item => {
            const itemId = itemsMap.get(item.itemId) || null;
            const storeId = storesMap.get(rejectedStore) || null;
            return {
              storeId,
              itemId,
              quantity: settings?.['serviceDocument'] == 'manual' ? 0 : (item.pendingQuantity * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0,
              status: 1,
              addedBy: createdBy,
              price: item?.price / (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1)),
              isRejected: true,
              documentNumber: document.documentNumber,
              approvalId: approval.id,
              quantityForApproval: (item.pendingQuantity * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0
            }
          }), { transaction: t }
          ),
          models.StockTransfer.bulkCreate(items?.filter(item => item.pendingQuantity && item.type != 'Finished Good').map(item => {
            const itemId = itemsMap.get(item.itemId) || null;
            const storeId = storesMap.get(rejectedStore) || null;
            return {
              transferNumber: generateTransferNumber(),
              fromStoreId: null,
              itemId,
              quantity: settings?.['serviceDocument'] == 'manual' ? 0 : (item.pendingQuantity * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0,
              toStoreId: storeId,
              transferDate: new Date().toISOString(),
              transferredBy: createdBy,
              comment: '',
              companyId,
              price: item?.price / (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1)),
              documentNumber: document.documentNumber,
              documentType,
              isRejected: true,
              approvalId: approval.id,
              quantityForApproval: (item.pendingQuantity * (item?.conversionFactor || (showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0
            }
          }), { transaction: t }),
          ]);
        }
      }
    }

    if (status && (documentType == 'Service Confirmation Grn')) {
      if (bomName) {
        const bomSeries = await models.BOMSeries.findOne({
          where: {
            companyId: Number(companyId),
            default: 1
          },
          transaction: t
        });
        const bom = await models.BOMDetails.create(
          {
            bomId: bomSeries ? (bomSeries?.prefix + bomSeries?.nextNumber) : generateProductionId(),
            bomName,
            status: 1,
            bomDescription: '',
            companyId: Number(companyId),
            userId: Number(createdBy)
          }, { transaction: t }
        );
        bomSeries && await bomSeries.update({ nextNumber: bomSeries?.nextNumber + 1 }, { transaction: t });
        const itemIds = [...items, finishedGood]?.map(item => item?.itemId);
        const existingItems = await models.Items.findAll({
          where: {
            companyId: Number(companyId),
            itemId: {
              [Op.in]: itemIds
            }
          },
          raw: true,
          attributes: ['id', 'itemId', 'metricsUnit'],
          transaction: t
        });
        const itemsMap = existingItems?.reduce((acc, curr) => {
          acc[curr.itemId] = curr.metricsUnit;
          return acc;
        }, {});
        const payload = items.map((item) => ({
          bomId: bom.id,
          itemId: item.itemId,
          itemName: item.itemName,
          uom: itemsMap[item.itemId],
          quantity: item.receivedToday || item.quantity,
          userId: Number(createdBy) || null,
          companyId: companyId || null,
          status: 1,
          store
        }));

        await models.BOMRawMaterial.bulkCreate(payload, { transaction: t });
        await models.BOMFinishedGoods.create({
          bomId: bom.id,
          itemId: finishedGood.itemId,
          itemName: finishedGood.itemName,
          uom: itemsMap[finishedGood.itemId],
          quantity: finishedGood.quantity,
          userId: Number(createdBy),
          companyId,
          status: 1,
          store
        }, { transaction: t });
      }
    }

    // handle linking docs for Sales and Purchase oreder

    if (status) {

      //SALES QUOTATION

      if (
        ["Sales Quotation"]
          .includes(documentType) &&
        enquiryNumber
      ) {
        const salesLead = await models.Documents.findOne({
          where: {
            companyId,
            documentNumber: enquiryNumber,
            documentType: 'Sales Lead'
          },
          transaction: t
        });

        if (salesLead) {
          const linkedDocuments = isValidJSON(salesLead.linkedDocuments) || [];
          if (!linkedDocuments.includes(documentNumber)) {
            linkedDocuments.push(documentNumber);
            await salesLead.update({ linkedDocuments }, { transaction: t });
          }
        }
      }

      if (
        ["Sales Order"]
          .includes(documentType) &&
        quotationNumber
      ) {
        const salesQuotation = await models.Documents.findOne({
          where: {
            companyId,
            documentNumber: quotationNumber,
            documentType: 'Sales Quotation'
          },
          transaction: t
        });

        if (salesQuotation) {
          const linkedDocuments = isValidJSON(salesQuotation.linkedDocuments) || [];
          if (!linkedDocuments.includes(documentNumber)) {
            linkedDocuments.push(documentNumber);
            await salesQuotation.update({ linkedDocuments }, { transaction: t });
          }
        }
      }

      // SALES FLOW
      if (
        [
          "Invoice",
          "Sales Return",
          "Credit Note",
          "Debit Note",
          "Delivery Challan",
          "Proforma Invoice",
        ].includes(documentType) &&
        orderConfirmationNumber
      ) {

        // Handle both single value and comma-separated values
        const orderNumbers = orderConfirmationNumber
          .split(",")
          .map(item => item.trim())
          .filter(Boolean);

        const salesOrders = await models.Documents.findAll({
          where: {
            companyId,
            documentNumber: orderNumbers,
            documentType: "Sales Order",
          },
          transaction: t,
        });

        for (const salesOrder of salesOrders) {
          const linkedDocuments = isValidJSON(salesOrder.linkedDocuments) || [];

          if (!linkedDocuments.includes(documentNumber)) {
            linkedDocuments.push(documentNumber);

            await salesOrder.update(
              { linkedDocuments },
              { transaction: t }
            );
          }
        }
      }

      if ((documentType === 'Credit Note' || documentType === 'Debit Note') && !orderConfirmationNumber) {
        const salesInvoice = await models.Documents.findOne({
          where: {
            companyId,
            documentNumber: invoiceNumber,
            documentType: 'Invoice'
          },
          transaction: t
        });
        if (salesInvoice) {
          const linkedDocuments = isValidJSON(salesInvoice.linkedDocuments) || [];
          if (!linkedDocuments.includes(documentNumber)) {
            linkedDocuments.push(documentNumber);
            await salesInvoice.update({ linkedDocuments }, { transaction: t });
          }
        }
      }

      // PURCHASE FLOW
      if (
        ["Purchase Invoice", "Goods Received Note", "Purchase Credit Note", "Purchase Debit Note", "Quality Report", "Purchase Return"]
          .includes(documentType) &&
        purchaseOrderNumber
      ) {
        const purchaseOrder = await models.Documents.findOne({
          where: {
            companyId,
            documentNumber: purchaseOrderNumber,
            documentType: 'Purchase Order'
          },
          transaction: t
        });

        if (purchaseOrder) {
          const linkedDocuments = isValidJSON(purchaseOrder.linkedDocuments) || [];

          if (!linkedDocuments.includes(documentNumber)) {
            linkedDocuments.push(documentNumber);
            await purchaseOrder.update({ linkedDocuments }, { transaction: t });
          }
        }

      }

      if ((documentType === 'Purchase Credit Note' || documentType === 'Purchase Debit Note') && !purchaseOrderNumber) {
        const purchaseInvoice = await models.Documents.findOne({
          where: {
            companyId,
            documentNumber: invoiceNumber,
            documentType: 'Purchase Invoice'
          },
          transaction: t
        });
        if (purchaseInvoice) {
          const linkedDocuments = isValidJSON(purchaseInvoice.linkedDocuments) || [];
          if (!linkedDocuments.includes(documentNumber)) {
            linkedDocuments.push(documentNumber);
            await purchaseInvoice.update({ linkedDocuments }, { transaction: t });
          }
        }
      }

      if (documentType === "Purchase Order" && indent_number) {
        const purchaseRequests = await models.Documents.findAll({
          where: {
            companyId,
            documentNumber: {
              [Op.in]: indent_number.split(",")
            },
            documentType: 'Purchase Request'
          },
          attributes: ['id', 'linkedDocuments'],
          transaction: t
        });
        for (const purchaseRequest of purchaseRequests) {
          const linkedDocuments = isValidJSON(purchaseRequest.linkedDocuments) || [];
          if (!linkedDocuments.includes(documentNumber)) {
            linkedDocuments.push(documentNumber);
            await purchaseRequest.update({ linkedDocuments }, { transaction: t });
          }
        }
      }

      if (rfqNumber) {
        const rfqDoc = await models.Documents.findOne({
          where: {
            companyId,
            documentNumber: rfqNumber,
            documentType: {
              [Op.in]: ['Request for Quotation', 'Request For Quotation']
            }
          },
          attributes: ['id', 'linkedDocuments'],
          transaction: t
        });
        if (rfqDoc) {
          const linkedDocuments = isValidJSON(rfqDoc.linkedDocuments) || [];
          if (!linkedDocuments.includes(documentNumber)) {
            linkedDocuments.push(documentNumber);
            await rfqDoc.update({ linkedDocuments }, { transaction: t });
          }
        }
      }

      // Service Order Flow
      if (
        ["Service Challan", "Service Grn", "Service Qr", "Service Debit Note", "Service Credit Note", "Service Invoice", "Service Proforma Invoice"]
          .includes(documentType) &&
        serviceOrderNumber
      ) {
        const serviceOrder = await models.Documents.findOne({
          where: {
            companyId,
            documentNumber: serviceOrderNumber,
            documentType: 'Service Order'
          },
          transaction: t
        });

        if (serviceOrder) {
          const linkedDocuments = isValidJSON(serviceOrder.linkedDocuments) || [];
          if (!linkedDocuments.includes(documentNumber)) {
            linkedDocuments.push(documentNumber);
            await serviceOrder.update({ linkedDocuments }, { transaction: t });
          }
        }

      }

      // Service Confirmation Flow
      if (
        ["Service Confirmation Challan", "Service Confirmation Grn", "Service Confirmation Qr", "Service Confirmation Debit Note", "Service Confirmation Credit Note", "Service Confirmation Invoice", "Service Confirmation Proforma Invoice"]
          .includes(documentType) &&
        ServiceConfirmationNumber
      ) {
        const serviceConfirmation = await models.Documents.findOne({
          where: {
            companyId,
            documentNumber: ServiceConfirmationNumber,
            documentType: 'Service Confirmation'
          },
          transaction: t
        });

        if (serviceConfirmation) {
          const linkedDocuments = isValidJSON(serviceConfirmation.linkedDocuments) || [];
          if (!linkedDocuments.includes(documentNumber)) {
            linkedDocuments.push(documentNumber);
            await serviceConfirmation.update({ linkedDocuments }, { transaction: t });
          }
        }

      }
    }

    if (status && documentType === "Sales Return" && challan_number && !invoiceNumber) {
      const challan = await models.Documents.findOne({
        where: {
          companyId,
          documentNumber: challan_number
        },
        transaction: t,
        attributes: ['status', 'id']
      });
      if (challan) {
        const challanItems = await models.DocumentItems.findAll({
          where: {
            companyId,
            documentNumber: challan_number
          },
          transaction: t
        });
        const challanItemsMap = challanItems.reduce((acc, curr) => {
          acc[curr.itemId] = curr.quantity;
          return acc;
        }, {});
        const previousSalesReturn = await models.Documents.findAll({
          where: {
            companyId,
            documentType: 'Sales Return',
            challan_number,
          },
          transaction: t,
          raw: true,
          attributes: ['documentNumber']
        });
        const previousSalesReturnItems = await models.DocumentItems.findAll({
          where: {
            companyId,
            documentNumber: {
              [Op.in]: previousSalesReturn.map(doc => doc.documentNumber)
            }
          },
          transaction: t,
          raw: true
        });
        const salesItemsMap = [...previousSalesReturnItems].reduce((acc, curr) => {
          acc[curr.itemId] = (acc[curr.itemId] || 0) + Number(curr.quantity);
          return acc;
        }, {});

        let partial = false;
        for (const key in challanItemsMap) {
          if (!salesItemsMap[key] || salesItemsMap[key] < challanItemsMap[key]) {
            partial = true;
            break;
          }
        }
        await challan.update({ status: partial ? 31 : 32 }, { transaction: t, });
      }
    }

    if (status && documentType === "Sales Return" && invoiceNumber) {
      const challan = await models.Documents.findOne({
        where: {
          companyId,
          documentNumber: invoiceNumber,
        },
        attributes: ["status", "id"],
        transaction: t,
      });

      if (challan) {
        const challanItems = await models.DocumentItems.findAll({
          where: {
            companyId,
            documentNumber: invoiceNumber,
          },
          transaction: t,
        });

        const challanItemsMap = challanItems.reduce((acc, curr) => {
          acc[curr.itemId] = Number(curr.quantity || 0);
          return acc;
        }, {});

        const previousSalesReturn = await models.Documents.findAll({
          where: {
            companyId,
            documentType: "Sales Return",
            invoiceNumber,
          },
          raw: true,
          attributes: ["documentNumber"],
          transaction: t,
        });

        const previousSalesReturnItems = await models.DocumentItems.findAll({
          where: {
            companyId,
            documentNumber: {
              [Op.in]: previousSalesReturn.map(
                (doc) => doc.documentNumber
              ),
            },
          },
          raw: true,
          transaction: t,
        });

        const salesItemsMap = previousSalesReturnItems.reduce(
          (acc, curr) => {
            acc[curr.itemId] =
              (acc[curr.itemId] || 0) + Number(curr.quantity || 0);

            return acc;
          },
          {}
        );

        let partial = false;

        for (const key in challanItemsMap) {
          if (
            !salesItemsMap[key] ||
            Number(salesItemsMap[key]) < Number(challanItemsMap[key])
          ) {
            partial = true;
            break;
          }
        }

        await challan.update(
          {
            status: partial ? 31 : 32,
          },
          {
            transaction: t,
          }
        );
      }
    }

    if (status && documentType === "Service Invoice" && serviceOrderNumber) {
      const documentItems = await models.DocumentItems.findAll({
        where: {
          companyId,
          documentNumber: serviceOrderNumber
        },
        attributes: ['serviceId', 'quantity'],
        transaction: t
      });

      const documentItemsMap = documentItems.reduce((acc, curr) => {
        acc[curr.serviceId] = curr.quantity;
        return acc;
      }, {});

      const previousServiceInvoice = await models.Documents.findAll({
        where: {
          companyId,
          documentType: 'Service Invoice',
          serviceOrderNumber,
        },
        attributes: ['documentNumber'],
        raw: true,
        transaction: t
      });

      const previousServiceInvoiceItems = await models.DocumentItems.findAll({
        where: {
          companyId,
          documentNumber: {
            [Op.in]: previousServiceInvoice.map(doc => doc.documentNumber)
          },
        },
        attributes: ['serviceId', 'quantity'],
        transaction: t
      });

      const serviceInvoiceItemsMap = previousServiceInvoiceItems.reduce((acc, curr) => {
        acc[curr.serviceId] = (acc[curr.serviceId] || 0) + Number(curr.quantity);
        return acc;
      }, {});

      let partial = false;
      for (const key in documentItemsMap) {
        if (!serviceInvoiceItemsMap[key] || serviceInvoiceItemsMap[key] < documentItemsMap[key]) {
          partial = true;
          break;
        }
      }
      await models.Documents.update({ status: partial ? 49 : 50 }, {
        where: {
          companyId,
          documentNumber: serviceOrderNumber
        },
        transaction: t
      });
    }

    await t.commit();
    res.status(201).json({
      message: !status ? "Document Saved as Draft Successfully" : message ? "Document created successfully and Inventory approval requested." : "Document created successfully!",
      documentNumber,
      data: { documentNumber }
    });
  }
  catch (error) {
    await t.rollback();
    console.log(error);
    res.status(500).json({ message: 'Something went wrong', error });
  }
}
async function getDocuments(req, res) {
  try {

    const { companyId, linkedDocuments, documentNumber, buyerName, field, counts, createdBy, approvedBy, requestedBy, currentPage, labels, pageSize, documentType = '', search = '', dealStatus, docTypeFilter, dateRange, rfqNumber, syncToTally, fromExtension, isExtension } = req.body;

    const offset = ((currentPage || 1) - 1) * (pageSize || 10);
    let documentstype = [];
    switch (documentType) {
      case "sales":
        documentstype = salesDocuments;
        break;
      case "purchase":
        documentstype = purchaseDocuments;
        break;
      case "documentServices":
        documentstype = serviceDocuments;
        break;
      case "serviceConfirmation":
        documentstype = serviceConfirmationDocuments;
        break;
      default:
        break;
    }

    let dateFilter = {};
    if (dateRange && Array.isArray(dateRange) && dateRange.length === 2) {
      const [startDate, endDate] = dateRange;
      dateFilter = {
        createdAt: {
          [Op.between]: [
            new Date(startDate + 'T00:00:00.000Z'),
            new Date(endDate + 'T23:59:59.999Z')
          ]
        }
      };
    }

    let syncToTallyFilter = {};
    if (typeof syncToTally === 'boolean' || syncToTally === 'true' || syncToTally === 'false') {
      if (syncToTally === true || syncToTally === 'true') {
        syncToTallyFilter = { syncToTally: true };
      } else {
        syncToTallyFilter = {
          [Op.or]: [
            { syncToTally: false },
            { syncToTally: null },
          ]
        };
      }
    }

    let documents = [];
    if (!currentPage || !pageSize) {
      documents = await models.Documents.findAll({
        where: {
          companyId,
          ...dateFilter,
          ...syncToTallyFilter,
          ...(rfqNumber ? { rfqNumber } : {}),
          ...buildJsonLikeSearch('linkedDocuments', linkedDocuments),
          ...(docTypeFilter?.length > 0 ? !createdBy ? {
            documentType: {
              [Op.in]: docTypeFilter,
            },
          } : {
            [Op.or]: [
              {
                documentType: {
                  [Op.in]: docTypeFilter
                }
              },
              {
                createdBy: Number(createdBy),
                documentType: {
                  [Op.in]: [
                    'Sales Quotation',
                    'Sales Order',
                    'Invoice',
                    'Purchase Request',
                    'Purchase Order',
                    'Purchase Invoice',
                  ]
                }
              }
            ],
          } : {}),
          ...(Array.isArray(search) && search.length
            ? {
              [Op.or]: search
                .filter(val => val && val.trim() !== "")
                .flatMap(val => [
                  { documentNumber: { [Op.like]: `%${val.trim()}%` } },
                  { documentType: { [Op.like]: `%${val.trim()}%` } },
                  { buyerName: { [Op.like]: `%${val.trim()}%` } },
                ]),
            }
            : {}),
        },
        order: [['createdAt', 'DESC']],
        include: [
          {
            model: models.LogisticDetails,
            as: 'logisticDetails'
          },
          {
            model: models.Users,
            as: 'creator',
            attributes: ['id', 'name', 'gstNumber']
          },
        ],
        distinct: true
      });
    } else {

      documents = await models.Documents.findAndCountAll({
        where: {
          companyId,
          ...dateFilter,
          ...syncToTallyFilter,
          ...(rfqNumber ? { rfqNumber } : {}),
          ...buildJsonLikeSearch('linkedDocuments', linkedDocuments),
          ...(documentstype.length > 0 && {
            documentType: {
              [Op.in]: documentstype
            }
          }),
          ...(Array.isArray(documentNumber) && documentNumber.length
            ? {
              [Op.or]: documentNumber
                .filter(num => num && num.trim() !== "")
                .map(num => ({
                  documentNumber: { [Op.like]: `%${num.trim()}%` }
                })),
            }
            : {}),
          ...(Array.isArray(buyerName) && buyerName.length
            ? {
              [Op.or]: buyerName
                .filter(name => name && name.trim() !== "")
                .map(name => ({
                  buyerName: { [Op.like]: `%${name.trim()}%` }
                })),
            }
            : buyerName
              ? { buyerName: { [Op.like]: `%${buyerName.trim()}%` } }
              : {}),
          ...(requestedBy ? { createdBy: requestedBy } : {}),
          ...(approvedBy ? { approvedBy: approvedBy } : {}),
          ...(Array.isArray(dealStatus) && dealStatus.length > 0
            ? {
              status: {
                [Op.in]: dealStatus,
              },
            }
            : {
              status: {
                [Op.not]: 2,
              },
            }),
          ...(!dealStatus && counts
            ? {
              status: {
                [Op.notIn]: [29, 30, 51],
              },
            }
            : {
            }),
          ...(docTypeFilter?.length > 0 ? !createdBy ? {
            documentType: {
              [Op.in]: docTypeFilter,
            },
          } : {
            [Op.or]: [
              {
                documentType: {
                  [Op.in]: docTypeFilter
                }
              },
              {
                createdBy: Number(createdBy),
                documentType: {
                  [Op.in]: [
                    'Sales Quotation',
                    'Sales Order',
                    'Invoice',
                    'Purchase Request',
                    'Purchase Order',
                    'Purchase Invoice',
                  ]
                }
              }
            ],
          } : {}),
          ...(Array.isArray(search) && search.length
            ? {
              [Op.or]: search
                .filter(val => val && val.trim() !== "")
                .flatMap(val => [
                  { documentNumber: { [Op.like]: `%${val.trim()}%` } },
                  { documentType: { [Op.like]: `%${val.trim()}%` } },
                  { buyerName: { [Op.like]: `%${val.trim()}%` } },
                ]),
            }
            : {}),

          ...(labels?.length > 0 && {
            [Op.or]: labels.map(label =>
              where(
                fn("LOWER", cast(col("labels"), "text")),
                { [Op.like]: `%${label?.toLowerCase()}%` }
              )
            ),
          }),
          ...(field?.length > 0 && {
            [Op.or]: field.map(data =>
              where(
                fn("LOWER", cast(col("customFields"), "text")),
                { [Op.like]: `%${data?.toLowerCase()}%` }
              )
            ),
          }),
        },
        include: [
          {
            model: models.LogisticDetails,
            as: 'logisticDetails',
            where: { companyId: Number(companyId) },
            required: false,
          },
          {
            model: models.Users,
            as: 'creator',
            attributes: ['id', 'name'],
            where: { companyId: Number(companyId) },
            required: false,
          },
        ],
        order: [['createdAt', 'DESC']],
        distinct: true,
        limit: pageSize,
        offset,
      });
    }

    if (!documents || ((documents?.rows?.length === 0 || documents?.length === 0) && !counts)) {
      return res.status(200).json({
        total: 0,
        currentPage,
        pageSize,
        data: [],
      });
    }

    const documentNumbers = (documents?.rows || documents)?.map(doc => doc.documentNumber);
    const documentIds = (documents?.rows || documents).map(doc => doc.id);

    const [
      items,
      additionalCharges,
      bankDetails,
      termsConditions,
      attachments,
      documentComments
    ] = await Promise.all([
      models.DocumentItems.findAll({
        where: { documentNumber: documentNumbers, companyId },
        include: [
          {
            model: models.Items,
            as: 'itemDetails',
            where: { companyId: Number(companyId) },
            required: false,
            attributes: ['itemId', 'category', 'subCategory', 'microCategory']
          }
        ]
      }),
      models.DocumentAdditionalCharges.findAll({ where: { documentNumber: documentNumbers, companyId } }),
      models.DocumentBankDetails.findAll({ where: { documentNumber: documentNumbers, companyId } }),
      models.CompanyTermsCondition.findAll({ where: { documentNumber: documentNumbers, companyId } }),
      models.DocumentAttachments.findAll({ where: { documentNumber: documentNumbers, companyId } }),
      models.DocumentComments.findAll({ where: { documentId: documentIds } }),
    ]);

    const uniqueItemsMap = new Map();
    for (const item of items) {
      const key = `${item.documentNumber}_${item?.uniqueId || item.itemId}`;
      if (!uniqueItemsMap.has(key)) {
        uniqueItemsMap.set(key, item);
      }
    }
    const uniqueItems = Array.from(uniqueItemsMap.values());

    const formattedResult = (documents?.rows || documents)?.map(document => ({
      ...document.toJSON(),
      items: uniqueItems.filter(item => item.documentNumber === document.documentNumber),
      additionalCharges: additionalCharges.filter(charge => charge.documentNumber === document.documentNumber),
      bankDetails: bankDetails.find(bank => bank.documentNumber === document.documentNumber) || {},
      termsCondition: termsConditions.find(tc => tc.documentNumber === document.documentNumber) || {},
      attachments: attachments.filter(att => att.documentNumber === document.documentNumber),
      documentComments: documentComments.filter(comment => comment.documentId === document.id),
    }));

    if (fromExtension || isExtension) {
      const baseCountWhere = {
        companyId: Number(companyId),
        ...(docTypeFilter?.length > 0 ? { documentType: { [Op.in]: docTypeFilter } } : { documentType: 'Invoice' }),
      };

      const [totalCount, syncedCount, pendingCount] = await Promise.all([
        models.Documents.count({ where: baseCountWhere }),
        models.Documents.count({ where: { ...baseCountWhere, syncToTally: true } }),
        models.Documents.count({ where: { ...baseCountWhere, [Op.or]: [{ syncToTally: false }, { syncToTally: null }] } }),
      ]);

      return res.status(200).json({
        total: documents.count !== undefined ? documents.count : (Array.isArray(documents) ? documents.length : 0),
        currentPage: Number(currentPage) || 1,
        pageSize: Number(pageSize) || 10,
        data: formattedResult,
        totalCount,
        syncedCount,
        pendingCount,
      });
    }

    if ((!currentPage || !pageSize) || (pageSize == 5000)) {
      return res.status(200).json(formattedResult)
    }

    if (counts) {
      const [pending, reject, approved] = await Promise.all([
        models.Documents.count({
          where: {
            status: {
              [Op.in]: [29, 51]
            },
            companyId: Number(companyId),
            [Op.or]: [
              {
                documentType: {
                  [Op.in]: docTypeFilter
                }
              },
              {
                createdBy: Number(createdBy),
                documentType: {
                  [Op.in]: [
                    'Sales Quotation',
                    'Sales Order',
                    'Invoice',
                    'Purchase Request',
                    'Purchase Order',
                    'Purchase Invoice',
                  ]
                }
              }
            ]
          }
        }),
        models.Documents.count({
          where: {
            status: 30,
            companyId: Number(companyId),
            [Op.or]: [
              {
                documentType: {
                  [Op.in]: docTypeFilter
                }
              },
              {
                createdBy: Number(createdBy),
                documentType: {
                  [Op.in]: [
                    'Sales Quotation',
                    'Sales Order',
                    'Invoice',
                    'Purchase Request',
                    'Purchase Order',
                    'Purchase Invoice',
                  ]
                }
              }
            ]
          }
        }),
        models.Documents.count({
          where: {
            companyId: Number(companyId),
            status: {
              [Op.notIn]: [2, 29, 30, 51]
            },
            [Op.or]: [
              {
                documentType: {
                  [Op.in]: docTypeFilter
                }
              },
              {
                createdBy: Number(createdBy),
                documentType: {
                  [Op.in]: [
                    'Sales Quotation',
                    'Sales Order',
                    'Invoice',
                    'Purchase Request',
                    'Purchase Order',
                    'Purchase Invoice',
                  ]
                }
              }
            ]

          }
        })
      ]);
      return res.status(200).json({
        total: documents.count,
        currentPage,
        pageSize,
        data: formattedResult,
        approveCount: approved,
        rejectedCount: reject,
        pendingCount: pending
      });
    }

    res.status(200).json({
      total: documents.count,
      currentPage,
      pageSize,
      data: formattedResult
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Something went wrong, please try again later!" });
  }
}

async function getDocumentById(req, res) {
  try {
    const { documentNumber, companyId } = req.body;

    const document = await models.Documents.findOne({
      where: { documentNumber, companyId },
      include: [{
        model: models.LogisticDetails,
        as: 'logisticDetails',
        where: { companyId: Number(companyId) },
        required: false,
      }],
      raw: true,
      nest: true
    });

    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    const [items, additionalCharges, bankDetails, termsCondition, attachments, documentComments] = await Promise.all([
      models.DocumentItems.findAll({ where: { documentNumber, companyId }, raw: true }),
      models.DocumentAdditionalCharges.findAll({ where: { documentNumber, companyId }, raw: true }),
      models.DocumentBankDetails.findOne({ where: { documentNumber, companyId }, raw: true }),
      models.CompanyTermsCondition.findOne({ where: { companyId, documentNumber }, raw: true }),
      models.DocumentAttachments.findAll({ where: { documentNumber, companyId }, raw: true }),
      models.DocumentComments.findAll({ where: { documentId: document.id }, raw: true }),
    ]);

    const response = {
      ...document,
      items,
      additionalCharges,
      bankDetails: bankDetails || {},
      termsCondition: termsCondition
        ? JSON.parse(termsCondition.termsCondition)
        : [],
      attachments: attachments.map(att => att.attachmentName),
      logisticDetails: document.logisticDetails || null,
      documentComments,
    };

    if (document.documentType === documentTypes.goodsReceive ||
      document.documentType === documentTypes.qualityReport ||
      document.documentType === documentTypes.purchaseInvoice
    ) {
      const batchItems = await models.BatchItems.findAll({
        where: {
          companyId,
          documentNumber: document.documentNumber
        },
        raw: true
      });
      const batchMap = batchItems.reduce((acc, current) => {
        if (acc[current.item]) {
          const obj = acc[current.item];
          acc[current.item] = [...obj, current];
        }
        else {
          acc[current.item] = [current];
        }
        return acc;
      }, {});
      const itemsId = batchItems.map(batch => batch.item);
      const items = await models.Items.findAll({
        where: {
          id: {
            [Op.in]: itemsId
          }
        },
        attributes: ['id', 'itemName', 'itemId'],
        raw: true
      });
      const batches = {};
      for (const item of items) {
        batches[item.itemId] = batchMap[item.id];
      }
      response.batches = batches;
    }

    return res.status(200).json(response);

  } catch (error) {
    console.error("Error fetching document:", error);
    return res.status(500).json({ message: "Something went wrong, please try again later!" });
  }
}

async function fetchCurrentDoc(req, res) {
  try {
    const { documentNumber, companyId } = req.body;

    const document = await models.Documents.findOne({
      where: { documentNumber, companyId },
      include: [
        {
          model: models.LogisticDetails,
          as: 'logisticDetails',
          where: { companyId: Number(companyId) },
          required: false,
        }],
      raw: true,
      nest: true
    });

    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    const [items, additionalCharges, bankDetails, termsCondition, attachments, documentComments] = await Promise.all([
      models.DocumentItems.findAll({ where: { documentNumber, companyId }, raw: true }),
      models.DocumentAdditionalCharges.findAll({ where: { documentNumber, companyId }, raw: true }),
      models.DocumentBankDetails.findOne({ where: { documentNumber, companyId }, raw: true }),
      models.CompanyTermsCondition.findOne({ where: { companyId, documentNumber }, raw: true }),
      models.DocumentAttachments.findAll({ where: { documentNumber, companyId }, raw: true }),
      models.DocumentComments.findAll({ where: { documentId: document.id }, raw: true }),
    ]);

    const response = {
      ...document,
      items,
      additionalCharges,
      bankDetails: bankDetails || {},
      termsCondition: termsCondition
        ? JSON.parse(termsCondition.termsCondition)
        : [],
      attachments: attachments.map(att => att.attachmentName),
      logisticDetails: document.logisticDetails || null,
      documentComments,
    };

    return res.status(200).json(response);

  } catch (error) {
    console.error("Error fetching document:", error);
    return res.status(500).json({ message: "Something went wrong, please try again later!" });
  }
}

async function discardDocument(req, res) {
  const { documentId, companyId, userId } = req.body;
  let linkedDocument = null;
  const t = await models.sequelize.transaction();
  try {
    const document = await models.Documents.findOne({
      where: { id: documentId, companyId },
      transaction: t,
      lock: t.LOCK.UPDATE
    });

    if (!document) {
      await t.rollback();
      return res.status(404).json({ message: "Document not found!" });
    }

    if (document.status == 2) {
      await t.rollback();
      return res.status(400).json({ message: "Document is already discarded!" });
    }

    if (document.documentType === documentTypes.salesEnquiry) {
      linkedDocument = await models.Documents.findOne({
        where: {
          companyId,
          enquiryNumber: document.documentNumber,
          status: {
            [Op.ne]: 2,
          },
        },
        transaction: t
      });
      if (linkedDocument) {
        await t.rollback();
        return res.status(409).json({ message: 'You can not discard this document, It is linked with other documents.' })
      }
    }
    if (document.documentType === documentTypes.salesQuotation) {
      linkedDocument = await models.Documents.findOne({
        where: {
          companyId,
          quotationNumber: document.documentNumber,
          status: {
            [Op.ne]: 2,
          },
          documentType: documentTypes.orderConfirmation
        },
        transaction: t
      });
      if (linkedDocument) {
        await t.rollback();
        return res.status(409).json({ message: 'You can not discard this document, It is linked with other documents.' })
      }
      await models.Documents.update({ quotationNumber: null }, {
        where: {
          quotationNumber: document.documentNumber,
          DocumentType: documentTypes.salesEnquiry
        },
        transaction: t
      })
    }
    if (document.documentType === documentTypes.orderConfirmation) {
      const purchaseRequest = await models.Documents.findOne({
        where: {
          orderConfirmationNumber: {
            [Op.like]: `%${document.documentNumber},%`,
          },
          status: {
            [Op.ne]: 2,
          },
        },
        transaction: t
      });
      linkedDocument = await models.Documents.findOne({
        where: {
          companyId,
          orderConfirmationNumber: document.documentNumber,
          status: {
            [Op.ne]: 2,
          },
        },
        transaction: t
      });
      if (linkedDocument || purchaseRequest) {
        await t.rollback();
        return res.status(409).json({ message: 'You can not discard this document, It is linked with other documents.' })
      }
      await models.Documents.update({ status: 1 }, {
        where: {
          documentNumber: document.quotationNumber,
        },
        transaction: t
      });
    }
    if (document.documentType === documentTypes.deliveryChallan) {
      linkedDocument = await models.Documents.findOne({
        where: {
          companyId,
          challan_number: document.documentNumber,
          status: {
            [Op.ne]: 2,
          },
        },
        transaction: t
      });
      if (linkedDocument) {
        await t.rollback();
        return res.status(409).json({ message: 'You can not discard this document, It is linked with other documents.' })
      }
      const stockTransfers = await models.StockTransfer.findAll({
        where: {
          documentNumber: document.documentNumber,
          companyId
        },
        transaction: t
      });
      const storeItems = [], stockHistory = [];
      const transferNumber = generateTransferNumber();
      for (const stockTransfer of stockTransfers) {
        stockHistory.push({
          transferNumber,
          fromStoreId: null,
          itemId: stockTransfer.itemId,
          quantity: stockTransfer.quantity * -1,
          toStoreId: stockTransfer.fromStoreId,
          transferDate: new Date().toISOString(),
          transferredBy: userId,
          comment: '',
          companyId: stockTransfer.companyId,
          price: stockTransfer?.price,
          documentNumber: document.documentNumber,
          documentType: stockTransfer.documentType,
        });
        storeItems.push({
          storeId: stockTransfer.fromStoreId,
          itemId: stockTransfer.itemId,
          quantity: stockTransfer.quantity * -1,
          status: 1,
          addedBy: stockTransfer.transferredBy,
          price: stockTransfer?.actualPrice
        })
      }
      await Promise.all([
        models.StoreItems.bulkCreate(storeItems, { transaction: t }),
        models.StockTransfer.bulkCreate(stockHistory, { transaction: t })
      ]);
      if (document.orderConfirmationNumber) {
        await models.Documents.update({ status: 1 }, {
          where: {
            companyId,
            documentNumber: document.orderConfirmationNumber
          },
          transaction: t
        })
      }
    }
    if (document.documentType === documentTypes.invoice) {
      linkedDocument = await models.Documents.findOne({
        where: {
          companyId,
          invoiceNumber: document.documentNumber,
          status: {
            [Op.ne]: 2,
          },
        },
        transaction: t
      });
      if (linkedDocument) {
        await t.rollback();
        return res.status(409).json({ message: 'You can not discard this document, It is linked with other documents.' })
      }
      const stockTransfers = await models.StockTransfer.findAll({
        where: {
          documentNumber: document.documentNumber,
          companyId
        },
        transaction: t
      });
      const storeItems = [], stockHistory = [];
      const transferNumber = generateTransferNumber();
      for (const stockTransfer of stockTransfers) {
        stockHistory.push({
          transferNumber,
          fromStoreId: null,
          itemId: stockTransfer.itemId,
          quantity: stockTransfer.quantity * -1,
          toStoreId: stockTransfer.fromStoreId,
          transferDate: new Date().toISOString(),
          transferredBy: userId,
          comment: '',
          companyId: stockTransfer.companyId,
          price: stockTransfer?.price,
          documentNumber: document.documentNumber,
          documentType: stockTransfer.documentType,
        });
        storeItems.push({
          storeId: stockTransfer.fromStoreId,
          itemId: stockTransfer.itemId,
          quantity: stockTransfer.quantity * -1,
          status: 1,
          addedBy: stockTransfer.transferredBy,
          price: stockTransfer?.actualPrice
        })
      }
      await Promise.all([
        models.StoreItems.bulkCreate(storeItems, { transaction: t }),
        models.StockTransfer.bulkCreate(stockHistory, { transaction: t })
      ]);
      if (document.orderConfirmationNumber) {
        await models.Documents.update({ status: 1 }, {
          where: {
            companyId,
            documentNumber: document.orderConfirmationNumber
          },
          transaction: t
        })
      }
    }
    if (document.documentType === documentTypes.proformaInvoice) {
      linkedDocument = await models.Documents.findOne({
        where: {
          companyId,
          performaInvoiceNumber: document.documentNumber,
          status: {
            [Op.ne]: 2,
          },
        },
        transaction: t
      });
      if (linkedDocument) {
        await t.rollback();
        return res.status(409).json({ message: 'You can not discard this document, It is linked with other documents.' })
      }
    }
    if (document.documentType === documentTypes.purchaseRequest) {
      const purchaseOrder = await models.Documents.findOne({
        where: {
          indent_number: {
            [Op.like]: `%${document.documentNumber},%`,
          },
          status: {
            [Op.ne]: 2,
          },
        },
        transaction: t
      })
      linkedDocument = await models.Documents.findOne({
        where: {
          companyId,
          indent_number: document.documentNumber,
          status: {
            [Op.ne]: 2,
          },
        },
        transaction: t
      });
      if (linkedDocument || purchaseOrder) {
        await t.rollback();
        return res.status(409).json({ message: 'You can not discard this document, It is linked with other documents.' })
      }
    }
    if (document.documentType === documentTypes.purchaseOrder) {
      linkedDocument = await models.Documents.findOne({
        where: {
          companyId,
          purchaseOrderNumber: document.documentNumber,
          documentType: {
            [Op.in]: [
              'Goods Received Note',
              'Quality Report',
              'Purchase Invoice',
              'Purchase Return',
              'Purchase Credit Note',
              'Purchase Debit Note',
            ],
          },
          status: {
            [Op.ne]: 2,
          },
        },
        transaction: t
      });
      if (linkedDocument) {
        await t.rollback();
        return res.status(409).json({ message: 'You can not discard this document, It is linked with other documents.' })
      }
      if (document.indent_number) {
        const indentNumbers = document.indent_number.split(",");
        const purchaseRequests = await models.Documents.findAll({
          where: {
            companyId,
            documentNumber: {
              [Op.in]: indentNumbers
            },
            documentType: 'Purchase Request'
          },
          attributes: ['id', 'linkedDocuments'],
          transaction: t
        });
        for (const purchaseRequest of purchaseRequests) {
          const linkedDocuments = isValidJSON(purchaseRequest.linkedDocuments) || [];
          if (linkedDocuments.includes(document.documentNumber)) {
            linkedDocuments.splice(linkedDocuments.indexOf(document.documentNumber), 1);
            await purchaseRequest.update({ linkedDocuments }, { transaction: t });
          }
        }
      }
    }
    if (['Request for Quotation', 'Request For Quotation'].includes(document.documentType)) {
      linkedDocument = await models.Documents.findOne({
        where: {
          companyId,
          rfqNumber: document.documentNumber,
          status: {
            [Op.ne]: 2,
          },
        },
        transaction: t
      });
      if (linkedDocument) {
        await t.rollback();
        return res.status(409).json({ message: 'You can not discard this document, It is linked with other documents.' });
      }
    }
    if (document.documentType === documentTypes.goodsReceive) {
      const batch = await models.BatchItems.findOne({
        where: {
          companyId,
          documentNumber: document.documentNumber,
          [Op.or]: [
            {
              outQuantity: {
                [Op.gt]: 0
              }
            },
            {
              consumedQuantity: {
                [Op.gt]: 0
              }
            }
          ]
        },
        transaction: t
      });
      if (batch) {
        await t.rollback();
        return res.status(409).json({
          message: 'You can not discard this document after Batches Consumption.'
        });
      }
      linkedDocument = await models.Documents.findOne({
        where: {
          companyId,
          grn_number: document.documentNumber,
          status: {
            [Op.ne]: 2,
          },
        },
        transaction: t
      });
      if (linkedDocument) {
        await t.rollback();
        return res.status(409).json({ message: 'You can not discard this document, It is linked with other documents.' })
      }
      const stockTransfers = await models.StockTransfer.findAll({
        where: {
          companyId,
          documentNumber: document.documentNumber,
        },
        transaction: t
      });
      const stockHistory = [];
      if (document.store) {
        const store = await models.Store.findOne({
          where: { name: document.store, companyId },
          transaction: t
        });
        if (store) {
          await models.StoreItems.update({ quantity: 0 }, {
            where: { documentNumber: document.documentNumber, storeId: store.id },
            transaction: t
          });
        }
      } else {
        const storeIds = [...new Set(stockTransfers.map(st => st.toStoreId).filter(Boolean))];
        for (const sId of storeIds) {
          await models.StoreItems.update({ quantity: 0 }, {
            where: { documentNumber: document.documentNumber, storeId: sId },
            transaction: t
          });
        }
      }
      const transferNumber = generateTransferNumber();
      for (const stockTransfer of stockTransfers) {
        stockHistory.push({
          transferNumber,
          fromStoreId: stockTransfer.toStoreId,
          itemId: stockTransfer.itemId,
          quantity: stockTransfer.quantity * -1,
          toStoreId: null,
          transferDate: new Date().toISOString(),
          transferredBy: userId,
          comment: '',
          companyId: stockTransfer.companyId,
          price: stockTransfer?.price,
          documentNumber: document.documentNumber,
          documentType: stockTransfer.documentType,
          actualPrice: stockTransfer.price
        });
      }
      await models.StockTransfer.bulkCreate(stockHistory, { transaction: t });
      await models.Documents.update({ status: 1 }, {
        where: {
          companyId,
          documentNumber: document.purchaseOrderNumber
        },
        transaction: t
      });
      await models.BatchItems.update({ status: 0 }, {
        where: {
          documentNumber: document.documentNumber,
          companyId
        },
        transaction: t
      });
      await models.Batches.update({ status: 0 }, {
        where: {
          documentNumber: document.documentNumber,
          companyId
        },
        transaction: t
      });
    }
    if (
      document.documentType === documentTypes.purchaseInvoice ||
      document.documentType === 'Purchase Invoice'
    ) {
      linkedDocument = await models.Documents.findOne({
        where: {
          companyId,
          invoiceNumber: document.documentNumber,
          status: {
            [Op.ne]: 2,
          },
        },
        transaction: t
      });
      if (linkedDocument) {
        await t.rollback();
        return res.status(409).json({ message: 'You can not discard this document, It is linked with other documents.' })
      }
      const stockTransfers = await models.StockTransfer.findAll({
        where: {
          companyId,
          documentNumber: document.documentNumber,
        },
        transaction: t
      });
      const stockHistory = [];
      if (document.store) {
        const store = await models.Store.findOne({
          where: { name: document.store, companyId },
          transaction: t
        });
        if (store) {
          await models.StoreItems.update({ quantity: 0 }, {
            where: { documentNumber: document.documentNumber, storeId: store.id },
            transaction: t
          });
        }
      } else {
        const storeIds = [...new Set(stockTransfers.map(st => st.toStoreId).filter(Boolean))];
        for (const sId of storeIds) {
          await models.StoreItems.update({ quantity: 0 }, {
            where: { documentNumber: document.documentNumber, storeId: sId },
            transaction: t
          });
        }
      }
      const transferNumber = generateTransferNumber();
      for (const stockTransfer of stockTransfers) {
        stockHistory.push({
          transferNumber,
          fromStoreId: stockTransfer.toStoreId,
          itemId: stockTransfer.itemId,
          quantity: stockTransfer.quantity * -1,
          toStoreId: null,
          transferDate: new Date().toISOString(),
          transferredBy: userId,
          comment: '',
          companyId: stockTransfer.companyId,
          price: stockTransfer?.price,
          documentNumber: document.documentNumber,
          documentType: stockTransfer.documentType,
          actualPrice: stockTransfer.price
        });
      }
      await models.StockTransfer.bulkCreate(stockHistory, { transaction: t });
    }
    // if (
    //   document.documentType === "Service Invoice" ||
    //   document.documentType === documentTypes.serviceInvoice
    // ) {
    //   linkedDocument = await models.Documents.findOne({
    //     where: {
    //       companyId,
    //       invoiceNumber: document.documentNumber,
    //       status: {
    //         [Op.ne]: 2,
    //       },
    //     },
    //     transaction: t
    //   });
    //   if (linkedDocument) {
    //     await t.rollback();
    //     return res.status(409).json({ message: 'You can not discard this document, It is linked with other documents.' });
    //   }

    //   if (document.serviceOrderNumber) {
    //     const remainingInvoices = await models.Documents.findAll({
    //       where: {
    //         companyId,
    //         documentType: 'Service Invoice',
    //         serviceOrderNumber: document.serviceOrderNumber,
    //         id: { [Op.ne]: document.id },
    //         status: { [Op.ne]: 2 }
    //       },
    //       attributes: ['documentNumber'],
    //       raw: true,
    //       transaction: t
    //     });

    //     if (remainingInvoices.length === 0) {
    //       await models.Documents.update({ status: 1 }, {
    //         where: {
    //           companyId,
    //           documentNumber: document.serviceOrderNumber,
    //           documentType: 'Service Order',
    //           status: { [Op.in]: [49, 50] }
    //         },
    //         transaction: t
    //       });
    //     } else {
    //       const soItems = await models.DocumentItems.findAll({
    //         where: {
    //           companyId,
    //           documentNumber: document.serviceOrderNumber
    //         },
    //         attributes: ['serviceId', 'quantity'],
    //         transaction: t
    //       });
    //       const soItemsMap = soItems.reduce((acc, curr) => {
    //         acc[curr.serviceId] = curr.quantity;
    //         return acc;
    //       }, {});

    //       const remainingInvItems = await models.DocumentItems.findAll({
    //         where: {
    //           companyId,
    //           documentNumber: { [Op.in]: remainingInvoices.map(doc => doc.documentNumber) }
    //         },
    //         attributes: ['serviceId', 'quantity'],
    //         transaction: t
    //       });
    //       const invItemsMap = remainingInvItems.reduce((acc, curr) => {
    //         acc[curr.serviceId] = (acc[curr.serviceId] || 0) + Number(curr.quantity);
    //         return acc;
    //       }, {});

    //       let partial = false;
    //       for (const key in soItemsMap) {
    //         if (!invItemsMap[key] || invItemsMap[key] < soItemsMap[key]) {
    //           partial = true;
    //           break;
    //         }
    //       }
    //       await models.Documents.update({ status: partial ? 49 : 50 }, {
    //         where: {
    //           companyId,
    //           documentNumber: document.serviceOrderNumber,
    //           documentType: 'Service Order'
    //         },
    //         transaction: t
    //       });
    //     }
    //   }
    // }
    if (document.documentType === documentTypes.qualityReport) {
      const batch = await models.BatchItems.findOne({
        where: {
          companyId,
          documentNumber: document.documentNumber,
          [Op.or]: [
            {
              outQuantity: {
                [Op.gt]: 0
              }
            },
            {
              consumedQuantity: {
                [Op.gt]: 0
              }
            }
          ]
        },
        transaction: t
      });
      if (batch) {
        await t.rollback();
        return res.status(409).json({
          message: 'You can not discard this document after Batches Consumption.'
        });
      }
      const stockTransfers = await models.StockTransfer.findAll({
        where: {
          companyId,
          documentNumber: document.documentNumber,
        },
        transaction: t
      });
      const stockHistory = [];
      if (document.store) {
        const store = await models.Store.findOne({
          where: { name: document.store, companyId },
          transaction: t
        });
        if (store) {
          await models.StoreItems.update({ quantity: 0 }, {
            where: { documentNumber: document.documentNumber, storeId: store.id },
            transaction: t
          });
        }
      }
      if (document.rejectedStore) {
        const rejectStore = await models.Store.findOne({
          where: { name: document.rejectedStore, companyId },
          transaction: t
        });
        if (rejectStore) {
          await models.StoreItems.update({ quantity: 0 }, {
            where: { documentNumber: document.documentNumber, storeId: rejectStore.id },
            transaction: t
          });
        }
      }
      if (!document.store || !document.rejectedStore) {
        const storeIds = [...new Set(stockTransfers.map(st => st.toStoreId).filter(Boolean))];
        for (const sId of storeIds) {
          await models.StoreItems.update({ quantity: 0 }, {
            where: { documentNumber: document.documentNumber, storeId: sId },
            transaction: t
          });
        }
      }
      const transferNumber = generateTransferNumber();
      for (const stockTransfer of stockTransfers) {
        stockHistory.push({
          transferNumber,
          fromStoreId: stockTransfer.toStoreId,
          itemId: stockTransfer.itemId,
          quantity: stockTransfer.quantity * -1,
          toStoreId: null,
          transferDate: new Date().toISOString(),
          transferredBy: userId,
          comment: '',
          companyId: stockTransfer.companyId,
          price: stockTransfer?.price,
          documentNumber: document.documentNumber,
          documentType: stockTransfer.documentType,
          actualPrice: stockTransfer.price,
          isRejected: stockTransfer?.isRejected
        });
      }
      await models.StockTransfer.bulkCreate(stockHistory, { transaction: t });
      await models.Documents.update({ status: 1 }, {
        where: {
          documentNumber: document.grn_number
        },
        transaction: t
      });
    }
    if (document.documentType === "Service Order") {
      await models.Production.update({ serviceOrderNumber: null }, {
        where: {
          serviceOrderNumber: document.documentNumber,
          companyId
        },
        transaction: t
      });
    }

    if (document.documentType === "Service Challan") {
      const stockTransfers = await models.StockTransfer.findAll({
        where: {
          companyId,
          documentNumber: document.documentNumber,
        },
        transaction: t
      });
      const storeItems = [], stockHistory = [];
      const transferNumber = generateTransferNumber();
      for (const stockTransfer of stockTransfers) {
        stockHistory.push({
          transferNumber,
          fromStoreId: null,
          itemId: stockTransfer.itemId,
          quantity: stockTransfer.quantity * -1,
          toStoreId: stockTransfer.fromStoreId,
          transferDate: new Date().toISOString(),
          transferredBy: userId,
          comment: '',
          companyId: stockTransfer.companyId,
          price: stockTransfer?.price,
          documentNumber: document.documentNumber,
          documentType: stockTransfer.documentType,
        });
        storeItems.push({
          storeId: stockTransfer.fromStoreId,
          itemId: stockTransfer.itemId,
          quantity: stockTransfer.quantity * -1,
          status: 1,
          addedBy: stockTransfer.transferredBy,
          price: stockTransfer?.actualPrice
        })
      }
      await Promise.all([
        models.StoreItems.bulkCreate(storeItems, { transaction: t }),
        models.StockTransfer.bulkCreate(stockHistory, { transaction: t })
      ]);
      if (document.serviceOrderNumber) {
        const production = await models.Production.findOne({
          where: {
            companyId,
            serviceOrderNumber: document.serviceOrderNumber,
          },
          transaction: t
        });
        if (production) {
          const documentItems = await models.DocumentItems.findAll({
            where: {
              companyId,
              documentNumber: document.documentNumber,
            },
            transaction: t
          });
          const documentItemsMap = documentItems.reduce((acc, curr) => {
            acc[curr.itemId] = curr.quantity;
            return acc;
          }, {});
          const rawMaterial = await models.ProductionRawMaterials.findAll({
            where: {
              productionId: production.id
            },
            transaction: t
          });
          for (const element of rawMaterial) {
            if (documentItemsMap[element.itemId]) {
              await element.update({ consumedQuantity: element.consumedQuantity - documentItemsMap[element.itemId] }, { transaction: t });
            }
          }
        }
      }
    }

    if (document.documentType === "Service Grn" && document.challan_number) {
      const serviceChallan = await models.Documents.findOne({
        where: {
          companyId,
          documentNumber: document.challan_number,
          documentType: 'Service Challan'
        },
        transaction: t
      });
      if (serviceChallan?.addStockOn === "GRN") {
        const stockTransfers = await models.StockTransfer.findAll({
          where: {
            companyId,
            documentNumber: document.documentNumber,
          },
          transaction: t
        });
        const stockHistory = [];
        if (document.store) {
          const store = await models.Store.findOne({
            where: { companyId, name: document.store },
            transaction: t
          });
          if (store) {
            await models.StoreItems.update({ quantity: 0 }, {
              where: { documentNumber: document.documentNumber, storeId: store.id },
              transaction: t
            });
          }
        } else {
          const storeIds = [...new Set(stockTransfers.map(st => st.toStoreId).filter(Boolean))];
          for (const sId of storeIds) {
            await models.StoreItems.update({ quantity: 0 }, {
              where: { documentNumber: document.documentNumber, storeId: sId },
              transaction: t
            });
          }
        }
        const transferNumber = generateTransferNumber();
        for (const stockTransfer of stockTransfers) {
          stockHistory.push({
            transferNumber,
            fromStoreId: stockTransfer.toStoreId,
            itemId: stockTransfer.itemId,
            quantity: stockTransfer.quantity * -1,
            toStoreId: null,
            transferDate: new Date().toISOString(),
            transferredBy: userId,
            comment: '',
            companyId: stockTransfer.companyId,
            price: stockTransfer?.price,
            documentNumber: document.documentNumber,
            documentType: stockTransfer.documentType,
            actualPrice: stockTransfer.price
          });
        }
        await models.StockTransfer.bulkCreate(stockHistory, { transaction: t });
      }
      if (serviceChallan?.serviceOrderNumber) {
        const production = await models.Production.findOne({
          where: {
            companyId,
            serviceOrderNumber: serviceChallan?.serviceOrderNumber
          },
          transaction: t
        });
        if (production) {
          const finishedGoods = await models.ProductionFinishedGoods.findAll({
            where: {
              productionId: production.id
            },
            transaction: t
          });
          const documentItems = await models.DocumentItems.findAll({
            where: {
              companyId,
              documentNumber: document.documentNumber
            },
            transaction: t
          });
          const documentItemsMap = documentItems.reduce((acc, curr) => {
            acc[curr.itemId] = curr.quantity;
            return acc;
          }, {});
          for (const element of finishedGoods) {
            if (serviceChallan.addStockOn === "GRN") {
              await element.update({
                producedQuantity: element.producedQuantity - documentItemsMap?.[element.itemId],
                passedQuantity: element.passedQuantity - documentItemsMap?.[element.itemId]
              }, { transaction: t })
            } else {
              await element.update({
                producedQuantity: element.producedQuantity - documentItemsMap?.[element.itemId],
              }, { transaction: t });
            }
          }
        }
      }
    }

    if (document.documentType === "Service Qr") {
      const stockTransfers = await models.StockTransfer.findAll({
        where: {
          companyId,
          documentNumber: document.documentNumber,
        },
        transaction: t
      });
      const stockHistory = [];
      if (document.store) {
        const store = await models.Store.findOne({
          where: { companyId, name: document.store },
          transaction: t
        });
        if (store) {
          await models.StoreItems.update({ quantity: 0 }, {
            where: { documentNumber: document.documentNumber, storeId: store.id },
            transaction: t
          });
        }
      } else {
        const storeIds = [...new Set(stockTransfers.map(st => st.toStoreId).filter(Boolean))];
        for (const sId of storeIds) {
          await models.StoreItems.update({ quantity: 0 }, {
            where: { documentNumber: document.documentNumber, storeId: sId },
            transaction: t
          });
        }
      }
      const transferNumber = generateTransferNumber();
      for (const stockTransfer of stockTransfers) {
        stockHistory.push({
          transferNumber,
          fromStoreId: stockTransfer.toStoreId,
          itemId: stockTransfer.itemId,
          quantity: stockTransfer.quantity * -1,
          toStoreId: null,
          transferDate: new Date().toISOString(),
          transferredBy: userId,
          comment: '',
          companyId: stockTransfer.companyId,
          price: stockTransfer?.price,
          documentNumber: document.documentNumber,
          documentType: stockTransfer.documentType,
          actualPrice: stockTransfer.price
        });
      }
      await models.StockTransfer.bulkCreate(stockHistory, { transaction: t });

      if (document?.serviceOrderNumber) {
        const production = await models.Production.findOne({
          where: {
            companyId,
            serviceOrderNumber: document?.serviceOrderNumber
          },
          transaction: t
        });
        if (production) {
          const finishedGoods = await models.ProductionFinishedGoods.findAll({
            where: {
              productionId: production.id
            },
            transaction: t
          });
          const documentItems = await models.DocumentItems.findAll({
            where: {
              companyId,
              documentNumber: document.documentNumber
            },
            transaction: t
          });
          const rejectMap = {};
          const documentItemsMap = documentItems.reduce((acc, curr) => {
            acc[curr.itemId] = curr.receivedToday || 0;
            rejectMap[curr.itemId] = curr.pendingQuantity || 0;
            return acc;
          }, {});
          for (const element of finishedGoods) {
            await element.update({
              rejectQuantity: element.rejectQuantity - rejectMap?.[element.itemId],
              passedQuantity: element.passedQuantity - documentItemsMap?.[element.itemId]
            }, { transaction: t });
          }
        }
      }
    }

    if (
      ["Sales Quotation"]
        .includes(document.documentType) &&
      document.enquiryNumber
    ) {
      const salesLead = await models.Documents.findOne({
        where: {
          companyId,
          documentNumber: document.enquiryNumber,
          documentType: 'Sales Lead'
        },
        transaction: t
      });

      if (salesLead && Array.isArray(isValidJSON(salesLead.linkedDocuments))) {
        const updatedLinkedDocuments = isValidJSON(salesLead.linkedDocuments)
          .filter(docNo => docNo !== document.documentNumber);

        // Update only if something changed
        if (updatedLinkedDocuments.length !== isValidJSON(salesLead.linkedDocuments).length) {
          await salesLead.update({ linkedDocuments: updatedLinkedDocuments }, { transaction: t });
        }
      }
    }

    if (
      ["Sales Order"]
        .includes(document.documentType) &&
      document.quotationNumber
    ) {
      const salesQuotation = await models.Documents.findOne({
        where: {
          companyId,
          documentNumber: document.quotationNumber,
          documentType: 'Sales Quotation'
        },
        transaction: t
      });

      if (salesQuotation && Array.isArray(isValidJSON(salesQuotation.linkedDocuments))) {
        const updatedLinkedDocuments = isValidJSON(salesQuotation.linkedDocuments)
          .filter(docNo => docNo !== document.documentNumber);

        // Update only if something changed
        if (updatedLinkedDocuments.length !== isValidJSON(salesQuotation.linkedDocuments).length) {
          await salesQuotation.update({ linkedDocuments: updatedLinkedDocuments }, { transaction: t });
        }
      }
    }
    if (
      [
        "Invoice",
        "Sales Return",
        "Credit Note",
        "Debit Note",
        "Delivery Challan",
        "Proforma Invoice",
      ].includes(document.documentType) &&
      document.orderConfirmationNumber
    ) {

      // Handle single + comma separated order numbers
      const orderNumbers = document.orderConfirmationNumber
        .split(",")
        .map(item => item.trim())
        .filter(Boolean);

      const salesOrders = await models.Documents.findAll({
        where: {
          companyId,
          documentNumber: orderNumbers,
          documentType: "Sales Order",
        },
        transaction: t,
      });

      for (const salesOrder of salesOrders) {
        const linkedDocuments = isValidJSON(salesOrder.linkedDocuments);

        if (Array.isArray(linkedDocuments)) {
          const updatedLinkedDocuments = linkedDocuments.filter(
            docNo => docNo !== document.documentNumber
          );

          // Update only if changed
          if (updatedLinkedDocuments.length !== linkedDocuments.length) {
            await salesOrder.update(
              { linkedDocuments: updatedLinkedDocuments },
              { transaction: t }
            );
          }
        }
      }
    }

    if (document.documentType === 'Credit Note' || document.documentType === 'Debit Note' && !document.orderConfirmationNumber) {
      const salesInvoice = await models.Documents.findOne({
        where: {
          companyId,
          documentNumber: document.invoiceNumber,
          documentType: 'Invoice'
        },
        transaction: t
      });
      if (salesInvoice && Array.isArray(isValidJSON(salesInvoice.linkedDocuments))) {
        const updatedLinkedDocuments = isValidJSON(salesInvoice.linkedDocuments)
          .filter(docNo => docNo !== document.documentNumber);

        if (updatedLinkedDocuments.length !== isValidJSON(salesInvoice.linkedDocuments).length) {
          await salesInvoice.update({ linkedDocuments: updatedLinkedDocuments }, { transaction: t });
        }
      }
    }

    if (
      ["Purchase Invoice", "Goods Received Note", "Purchase Credit Note", "Purchase Debit Note", "Quality Report", "Purchase Return"]
        .includes(document.documentType) &&
      document.purchaseOrderNumber
    ) {
      const purchaseOrder = await models.Documents.findOne({
        where: {
          companyId,
          documentNumber: document.purchaseOrderNumber,
          documentType: 'Purchase Order'
        },
        transaction: t
      });

      if (purchaseOrder && Array.isArray(isValidJSON(purchaseOrder.linkedDocuments))) {
        const updatedLinkedDocuments = isValidJSON(purchaseOrder.linkedDocuments)
          .filter(docNo => docNo !== document.documentNumber);

        if (updatedLinkedDocuments.length !== isValidJSON(purchaseOrder.linkedDocuments).length) {
          await purchaseOrder.update({ linkedDocuments: updatedLinkedDocuments }, { transaction: t });
        }
      }
    }

    if (document.documentType === 'Purchase Credit Note' || document.documentType === 'Purchase Debit Note' && !document.purchaseOrderNumber) {
      const purchaseInvoice = await models.Documents.findOne({
        where: {
          companyId,
          documentNumber: document.invoiceNumber,
          documentType: 'Purchase Invoice'
        },
        transaction: t
      });
      if (purchaseInvoice && Array.isArray(isValidJSON(purchaseInvoice.linkedDocuments))) {
        const updatedLinkedDocuments = isValidJSON(purchaseInvoice.linkedDocuments)
          .filter(docNo => docNo !== document.documentNumber);

        if (updatedLinkedDocuments.length !== isValidJSON(purchaseInvoice.linkedDocuments).length) {
          await purchaseInvoice.update({ linkedDocuments: updatedLinkedDocuments }, { transaction: t });
        }
      }
    }

    if (document.rfqNumber) {
      const rfqDoc = await models.Documents.findOne({
        where: {
          companyId,
          documentNumber: document.rfqNumber,
          documentType: {
            [Op.in]: ['Request for Quotation', 'Request For Quotation']
          }
        },
        transaction: t
      });

      if (rfqDoc && Array.isArray(isValidJSON(rfqDoc.linkedDocuments))) {
        const updatedLinkedDocuments = isValidJSON(rfqDoc.linkedDocuments)
          .filter(docNo => docNo !== document.documentNumber);

        if (updatedLinkedDocuments.length !== isValidJSON(rfqDoc.linkedDocuments).length) {
          await rfqDoc.update({ linkedDocuments: updatedLinkedDocuments }, { transaction: t });
        }
      }
    }

    if (
      ["Service Challan", "Service GRN", "Service QR", "Service Debit Note", "Service Credit Note", "Service Invoice", "Service Proforma Invoice"]
        .includes(document.documentType) &&
      document.serviceOrderNumber
    ) {
      const serviceOrder = await models.Documents.findOne({
        where: {
          companyId,
          documentNumber: document.serviceOrderNumber,
          documentType: 'Service Order'
        },
        transaction: t
      });

      if (serviceOrder && Array.isArray(isValidJSON(serviceOrder.linkedDocuments))) {
        const updatedLinkedDocuments = isValidJSON(serviceOrder.linkedDocuments)
          .filter(docNo => docNo !== document.documentNumber);

        if (updatedLinkedDocuments.length !== isValidJSON(serviceOrder.linkedDocuments).length) {
          await serviceOrder.update({ linkedDocuments: updatedLinkedDocuments }, { transaction: t });
        }
      }
    }

    if (
      ["Service Confirmation Challan", "Service Confirmation GRN", "Service Confirmation QR", "Service Confirmation Debit Note", "Service Confirmation Credit Note", "Service Confirmation Invoice", "Service Confirmation Proforma Invoice"]
        .includes(document.documentType) &&
      document.ServiceConfirmationNumber
    ) {
      const serviceConfirmation = await models.Documents.findOne({
        where: {
          companyId,
          documentNumber: document.ServiceConfirmationNumber,
          documentType: 'Service Confirmation'
        },
        transaction: t
      });

      if (serviceConfirmation && Array.isArray(isValidJSON(serviceConfirmation.linkedDocuments))) {
        const updatedLinkedDocuments = isValidJSON(serviceConfirmation.linkedDocuments)
          .filter(docNo => docNo !== document.documentNumber);

        if (updatedLinkedDocuments.length !== isValidJSON(serviceConfirmation.linkedDocuments).length) {
          await serviceConfirmation.update({ linkedDocuments: updatedLinkedDocuments }, { transaction: t });
        }
      }
    }

    const isPermanentDelete = [
      documentTypes.purchaseInvoice,
      'Purchase Invoice',
      documentTypes.serviceInvoice,
      'Service Invoice'
    ].includes(document.documentType) ||
      (document.documentType && ['purchase invoice', 'service invoice'].includes(document.documentType.toLowerCase()));

    if (isPermanentDelete) {
      await Promise.all([
        models.DocumentItems.destroy({
          where: {
            companyId,
            documentNumber: document.documentNumber
          },
          transaction: t
        }),
        models.DocumentAdditionalCharges.destroy({
          where: {
            companyId,
            documentNumber: document.documentNumber
          },
          transaction: t
        }),
        models.DocumentBankDetails.destroy({
          where: {
            companyId,
            documentNumber: document.documentNumber
          },
          transaction: t
        }),
        models.DocumentAttachments.destroy({
          where: {
            companyId,
            documentNumber: document.documentNumber
          },
          transaction: t
        }),
        models.DocumentComments.destroy({
          where: {
            documentId: document.id
          },
          transaction: t
        }),

        models.InventoryApproval ? models.InventoryApproval.destroy({
          where: {
            companyId,
            documentNumber: document.documentNumber
          },
          transaction: t
        }) : Promise.resolve(),
        models.Documents.destroy({
          where: {
            id: document.id,
            companyId
          },
          transaction: t
        })
      ]);

      await t.commit();
      return res.status(200).json({ message: 'Document Deleted Successfully.' });
    } else {
      await document.update({ status: 2 }, { transaction: t });
      await t.commit();
      return res.status(200).json({ message: 'Document Discarded Successfully.' });
    }
  } catch (error) {
    if (t) await t.rollback();
    console.log(error, 'error in discard docs');
    res.status(500).json({ message: 'Internal Server Error' })
  }
}

async function deleteDocument(req, res) {
  const { documentId } = req.body;

  // Check if documentId is provided
  if (!documentId) {
    return res.status(400).json({
      message: "Document ID is required",
    });
  }

  try {
    const document = await models.Documents.findByPk(documentId);
    if (!document) {
      return res.status(404).json({
        message: "Document not found",
      });
    }

    await Promise.all([
      models.DocumentItems.destroy({
        where: {
          companyId: document.companyId,
          documentNumber: document.documentNumber
        }
      }),
      models.DocumentAdditionalCharges.destroy({
        where: {
          companyId: document.companyId,
          documentNumber: document.documentNumber
        }
      }),
      models.DocumentBankDetails.destroy({
        where: {
          companyId: document.companyId,
          documentNumber: document.documentNumber
        }
      }),
      models.DocumentAttachments.destroy({
        where: {
          companyId: document.companyId,
          documentNumber: document.documentNumber
        }
      }),
      models.DocumentComments.destroy({
        where: {
          documentId: document.id
        }
      }),
      models.StoreItems.destroy({
        where: {
          companyId: document.companyId,
          documentNumber: document.documentNumber
        }
      }),
      models.StockTransfer.destroy({
        where: {
          companyId: document.companyId,
          documentNumber: document.documentNumber
        }
      }),
      models.LogPayment ? models.LogPayment.destroy({
        where: {
          companyId: document.companyId,
          documentNumber: document.documentNumber
        }
      }) : Promise.resolve(),
      models.logTDS ? models.logTDS.destroy({
        where: {
          companyId: document.companyId,
          documentNumber: document.documentNumber
        }
      }) : Promise.resolve(),
      models.InventoryApproval ? models.InventoryApproval.destroy({
        where: {
          companyId: document.companyId,
          documentNumber: document.documentNumber
        }
      }) : Promise.resolve(),
      models.Documents.destroy({ where: { id: documentId } })
    ]);

    res.status(200).json({
      message: "Document deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Something went wrong, please try again later!",
      error: error.message || error,
    });
  }
}

function getPreviewDocuments(req, res) {
  const { documentType } = req.body;

  if (!documentType) {
    return res.status(400).json({ message: "documentType is required" });
  }

  models.PreviewDocument.findAll({
    where: {
      documentType: req.body.documentType,
    },
  })
    .then((previewDocuments) => {
      if (!previewDocuments.length) {
        return res.status(200).json([]);
      }

      res.status(200).json(previewDocuments.map((doc) => doc.toJSON()));
    })
    .catch((error) => {
      console.error("Error fetching preview documents:", error);
      res
        .status(500)
        .json({ message: "Something went wrong, please try again later!" });
    });
}

async function getDocumentItems(req, res) {
  try {
    const { purchaseOrderNumber } = req.body;
    if (!purchaseOrderNumber) {
      return res.status(404).json({ message: 'Purchase order not found.' });
    }

    const purchaseOrders = await models.Documents.findAll({
      where:
      {
        purchaseOrderNumber,
        companyId: Number(req.body.companyId),
        documentType: documentTypes.goodsReceive,
        status: {
          [Op.ne]: 2
        }
      },
      attributes: ['documentNumber']
    });

    if (!purchaseOrders.length) {
      return res.status(200).json({ receivedByItem: {} });
    }

    const documentNumbers = purchaseOrders.map(doc => doc.documentNumber);

    const documentItems = await models.DocumentItems.findAll({
      where: {
        documentNumber: { [Op.in]: documentNumbers },
        companyId: req.body.companyId
      },
      attributes: ['itemId', 'uniqueId', 'receivedToday']
    });

    const receivedByItem = documentItems.reduce((acc, item) => {
      acc[item?.uniqueId || item.itemId] = (acc[item?.uniqueId || item.itemId] || 0) + item.receivedToday;
      return acc;
    }, {});

    res.status(200).json({ receivedByItem });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Something went wrong.' });
  }
}

async function shortCloseTransaction(req, res) {
  const { documentId } = req.body;
  try {
    if (!documentId) {
      return res.status(400).json({
        message: "Document ID is required",
      });
    }
    const document = await models.Documents.findOne({
      where: {
        id: documentId
      }
    });

    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }
    const status = document.documentType === documentTypes.purchaseOrder ? 27 : 22;
    await document.update({ status });

    return res.status(200).json({
      message: 'Transction Short Closed Successfully.'
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Something went wrong.' });
  }
}

async function getSalesDocumentItems(req, res) {
  const { documentNumber, documentType, companyId } = req.body;
  try {
    if (documentType === "Service Grn") {
      const documents = await models.Documents.findAll({
        where: {
          companyId: Number(companyId),
          documentType,
          challan_number: documentNumber,
          status: {
            [Op.notIn]: [0, 2]
          }
        },
        attributes: ['id', 'documentNumber'],
        raw: true
      });

      const documentIds = documents?.map(data => data.documentNumber);

      const documentItems = await models.DocumentItems.findAll({
        where: {
          companyId: Number(companyId),
          documentNumber: {
            [Op.in]: documentIds
          }
        },
        raw: true
      });
      const itemsmap = documentItems?.reduce((acc, curr) => {
        const key = curr?.uniqueId || curr.itemId;
        acc[key] = (acc[key] || 0) + curr.receivedToday;
        return acc;
      }, {});

      const challanItems = await models.DocumentItems.findAll({
        where: {
          companyId: Number(companyId),
          documentNumber
        },
        raw: true
      });

      const challanItemsMap = challanItems?.reduce((acc, curr) => {
        const key = curr?.uniqueId || curr.itemId;
        acc[key] = (acc[key] || 0) + curr.quantity;
        return acc;
      }, {});

      return res.status(200).json({
        itemsData: itemsmap,
        salesOrderItems: challanItemsMap,
        message: 'Data Fetched Successfully.'
      });
    }
    const documents = await models.Documents.findAll({
      where: {
        companyId: Number(companyId),
        documentType,
        orderConfirmationNumber: documentNumber,
        status: {
          [Op.notIn]: [0, 2]
        }
      },
      attributes: ['id', 'documentNumber'],
      raw: true
    });

    const documentIds = documents?.map(data => data.documentNumber);

    const documentItems = await models.DocumentItems.findAll({
      where: {
        companyId: Number(companyId),
        documentNumber: {
          [Op.in]: documentIds
        }
      },
      raw: true
    });
    const itemsmap = documentItems?.reduce((acc, curr) => {
      const key = curr?.uniqueId || curr.itemId;
      acc[key] = (acc[key] || 0) + curr.quantity;
      return acc;
    }, {});

    const salesOrderItems = await models.DocumentItems.findAll({
      where: {
        companyId: Number(companyId),
        documentNumber
      },
      raw: true
    });

    const salesOrderItemsMap = salesOrderItems?.reduce((acc, curr) => {
      const key = curr?.uniqueId || curr.itemId;
      acc[key] = (acc[key] || 0) + curr.quantity;
      return acc;
    }, {});

    return res.status(200).json({
      itemsData: itemsmap,
      salesOrderItems: salesOrderItemsMap,
      message: 'Data Fetched Successfully.'
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Something went wrong.' });
  }
}

async function editDocument(req, res) {
  try {
    const {
      documentType = null,
      documentNumber = null,
      documentTo = null,
      buyerName = null,
      buyerBillingAddress = null,
      advancePayment = null,
      buyerDeliveryAddress = null,
      buyerContactNumber = null,
      buyerEmail = null,
      supplierName = null,
      supplierBillingAddress = null,
      supplierDeliverAddress = null,
      supplierContactNo = null,
      supplierEmail = null,
      documentDate = null,
      ammendment = null,
      deliveryDate = null,
      ServiceConfirmationNumber = null,
      ServiceConfirmationDate = null,
      paymentTerm = null,
      store = null,
      rejectedStore = null,
      enquiryNumber = null,
      enquiryDate = null,
      logisticDetailsId = null,
      additionalDetails = null,
      signature = null,
      companyId = null,
      createdBy = null,
      status = null,
      ip_address = null,
      paymentDate = null,
      POCName = null,
      POCNumber = null,
      POCDate = null,
      OCNumber = null,
      OCDate = null,
      transporterName = null,
      TGNumber = null,
      TDNumber = null,
      TDDate = null,
      VehicleNumber = null,
      replyDate = null,
      Attention = null,
      invoiceNumber = null,
      invoiceDate = null,
      billDate = null,
      returnRecieveDate = null,
      creditNoteNumber = null,
      creditNotedate = null,
      items = [],
      additionalCharges = [],
      bankDetails = {},
      termsCondition = null,
      quotationNumber = null,
      quotationDate = null,
      orderConfirmationNumber = null,
      orderConfirmationDate = null,
      purchaseOrderNumber = null,
      purchaseOrderDate = null,
      grn_number = null,
      grn_Date = null,
      qualityReportNumber = null,
      qualityReportDate = null,
      indent_number = null,
      indent_date = null,
      supplier_invoice_number = null,
      supplier_invoice_date = null,
      challan_number = null,
      challan_date = null,
      debit_note_number = null,
      performaInvoiceNumber = null,
      performaInvoiceDate = null,
      salesReturnNumber = null,
      salesReturnDate = null,
      debit_note_date = null,
      pay_to_transporter = null,
      inspection_date = null,
      attachments = [],
      documentComments = null,
      tcsData = [],
      BuyerPANNumber = null,
      buyerSupplierKYCDetails = null,
      isRounded = null,
      reduceStockOnDC = '',
      reduceStockOnIV = '',
      GSTValue = null,
      buyerGSTNumber = null,
      supplierGSTNumber = null,
      is_refered = null,
      addStockOn = '',
      isDraft = false,
      purpose = '',
      requiredDate = null,
      requestedBy = '',
      department = '',
      showUnits = null,
      batches = null,
      supplyState = '',
      requestForApproval,
      customFields,
      customForms,
      isMultiCurrency = false,
      exchangeRate = 1.0,
      currencyCode = '',
      portOfLoading = null,
      portOfDischarge = null,
      countryOfOrigin = null,
      countryOfDischarge = null,
      finalDestination = null,
      countryOfFinalDestination = null,
      lcNumber = null,
      lcIssueBank = null,
      lutNumber = null,
      lutValidTill = null,
      containerNumber = null,
      endUserCode = null,
      supplyType = null,
      companies = [],
      submissionDeadline = null,
      rfqNumber = null
    } = req.body;

    const document = await models.Documents.findOne({
      where: {
        documentNumber,
        companyId: Number(companyId)
      }
    });
    if (!document) return res.status(404).json({ message: 'Document not found.' });

    if (documentType == 'Sales Lead') {
      const document = await models.Documents.findOne({
        where: {
          enquiryNumber: documentNumber,
          companyId: Number(companyId),
          documentType: {
            [Op.ne]: 'Sales Lead',
          },
          status: {
            [Op.ne]: 2,
          }
        }
      });
      if (document) {
        return res.status(400).json({ message: 'This document reference is available in other document. It is not be Edited.' });
      }
    }
    else if (documentType == 'Sales Quotation') {
      const document = await models.Documents.findOne({
        where: {
          quotationNumber: documentNumber,
          companyId: Number(companyId),
          documentType: {
            [Op.notIn]: ['Sales Lead', 'Sales Quotation']
          },
          status: {
            [Op.ne]: 2,
          }
        }
      });
      if (document) {
        return res.status(400).json({ message: 'This document reference is available in other document. It is not be Edited.' });
      }
    }
    else if (documentType == 'Sales Order') {
      const document = await models.Documents.findOne({
        where: {
          [Op.and]: [
            models.sequelize.where(
              models.sequelize.fn(
                'FIND_IN_SET',
                documentNumber,
                models.sequelize.col('orderConfirmationNumber')
              ),
              {
                [Op.gt]: 0
              }
            ),
            {
              companyId: Number(companyId),
              status: {
                [Op.ne]: 2,
              },
              documentType: {
                [Op.in]: ['Invoice', 'Delivery Challan', 'Proforma Invoice']
              }
            }
          ]
        }
      });
      // const document = await models.Documents.findOne({
      //   where: {
      //     orderConfirmationNumber: documentNumber,
      //     companyId: Number(companyId),
      //     status: {
      //       [Op.ne]: 2,
      //     },
      //     documentType: {
      //       [Op.in]: ['Invoice', 'Delivery Challan', 'Proforma Invoice']
      //     }
      //   }
      // });
      if (document) {
        return res.status(400).json({ message: 'This document reference is available in other document. It is not be Edited.' });
      }
      const invoiceChallanDocument = await models.Documents.findAll({
        where: {
          orderConfirmationNumber: documentNumber,
          companyId: Number(companyId),
          status: {
            [Op.ne]: 2,
          },
          documentType: {
            [Op.in]: ['Invoice', 'Delivery Challan']
          }
        }
      });
      const documentTypeMap = invoiceChallanDocument?.reduce((acc, curr) => {
        acc[curr.documentNumber] = curr.documentType;
        return acc;
      }, {});
      const documentItems = await models.DocumentItems.findAll({
        where: {
          documentNumber: {
            [Op.in]: invoiceChallanDocument?.map(doc => doc.documentNumber)
          },
          companyId: Number(companyId),
        },
        raw: true
      });
      const invoiceItemsMap = {}, challanItemsMap = {};
      documentItems.forEach(item => {
        if (documentTypeMap[item.documentNumber] === 'Invoice') {
          invoiceItemsMap[item.itemId] = (invoiceItemsMap[item.itemId] || 0) + Number(item.quantity);
        } else if (documentTypeMap[item.documentNumber] === 'Delivery Challan') {
          challanItemsMap[item.itemId] = (challanItemsMap[item.itemId] || 0) + Number(item.quantity);
        }
      });

      const itemsMap = items.reduce((acc, curr) => {
        acc[curr.itemId] = Number(curr.quantity);
        return acc;
      }, {});

      for (const element of Object.keys(invoiceItemsMap)) {
        if (!itemsMap[element] || itemsMap[element] < invoiceItemsMap[element]) {
          return res.status(400).json({ message: 'Sales Order Items Quantity Must be greater Than Invoice Items Quantity.' });
        }
      }

      for (const element of Object.keys(challanItemsMap)) {
        if (!itemsMap[element] || itemsMap[element] < challanItemsMap[element]) {
          return res.status(400).json({ message: 'Sales Order Items Quantity Must be greater Than Delivery Challan Items Quantity.' });
        }
      }
    }
    else if (documentType == 'Proforma Invoice') {
      const document = await models.Documents.findOne({
        where: {
          performaInvoiceNumber: documentNumber,
          companyId: Number(companyId),
          status: {
            [Op.ne]: 2,
          }
        }
      });
      if (document) {
        return res.status(400).json({ message: 'This document reference is available in other document. It is not be Edited.' });
      }
    }
    else if (documentType == 'Purchase Request') {
      const document = await models.Documents.findOne({
        where: {
          companyId: Number(companyId),
          status: {
            [Op.ne]: 2,
          },
          [Op.or]: [
            { indent_number: documentNumber },                    // only one value
            { indent_number: { [Op.like]: `${documentNumber},%` } }, // at start
            { indent_number: { [Op.like]: `%,${documentNumber},%` } }, // in middle
            { indent_number: { [Op.like]: `%,${documentNumber}` } },   // at end
          ],
        },
      });

      if (document) {
        return res.status(400).json({ message: 'This document reference is available in other document. It is not be Edited.' });
      }
    }
    else if (documentType == 'Purchase Order') {
      const document = await models.Documents.findOne({
        where: {
          purchaseOrderNumber: documentNumber,
          companyId: Number(companyId),
          status: {
            [Op.ne]: 2,
          },
          documentType: {
            [Op.in]: [
              'Goods Received Note',
              'Quality Report',
              'Purchase Invoice',
              'Purchase Return',
              'Purchase Credit Note',
              'Purchase Debit Note',
            ],
          },
        }
      });
      if (document) {
        return res.status(400).json({ message: 'This document reference is available in other document. It is not be Edited.' });
      }
    }
    else if (documentType == 'Service Order') {
      const document = await models.Documents.findOne({
        where: {
          serviceOrderNumber: documentNumber,
          companyId: Number(companyId),
          status: {
            [Op.ne]: 2,
          }
        }
      });
      if (document) {
        return res.status(400).json({ message: 'This document reference is available in other document. It is not be Edited.' });
      }
    }

    else if (documentType == 'Service Confirmation') {
      const document = await models.Documents.findOne({
        where: {
          ServiceConfirmationNumber: documentNumber,
          companyId: Number(companyId),
          status: {
            [Op.ne]: 2,
          }
        }
      });
      if (document) {
        return res.status(400).json({ message: 'This document reference is available in other document. It is not be Edited.' });
      }
    }
    else if (['Request for Quotation', 'Request For Quotation'].includes(documentType)) {
      const document = await models.Documents.findOne({
        where: {
          rfqNumber: documentNumber,
          companyId: Number(companyId),
          status: {
            [Op.ne]: 2,
          }
        }
      });
      if (document) {
        return res.status(400).json({ message: 'This document reference is available in other document. It is not be Edited.' });
      }
    }

    // Handle Purchase Order edit receivedToday updates
    if (documentType === documentTypes.purchaseOrder) {
      const oldIndentNumbers = document.indent_number ? document.indent_number.split(',') : [];
      const newIndentNumbers = (status && indent_number) ? indent_number.split(',') : [];
      const allIndentNumbers = [...new Set([...oldIndentNumbers, ...newIndentNumbers])];

      if (allIndentNumbers.length > 0) {
        const oldItems = await models.DocumentItems.findAll({
          where: {
            companyId,
            documentNumber: document.documentNumber
          }
        });
        const oldItemsMap = oldItems.reduce((acc, curr) => {
          const key = curr.uniqueId || curr.itemId;
          acc[key] = {
            quantity: curr.quantity,
            conversionFactor: curr.conversionFactor || 1
          };
          return acc;
        }, {});

        const newItemsMap = items.reduce((acc, curr) => {
          const key = curr.uniqueId || curr.itemId;
          acc[key] = {
            quantity: curr.quantity,
            conversionFactor: curr.conversionFactor || 1
          };
          return acc;
        }, {});

        for (const ind_number of allIndentNumbers) {
          const purchaseRequest = await models.Documents.findOne({
            where: {
              companyId,
              documentNumber: ind_number
            }
          });

          if (purchaseRequest) {
            const purchaseRequestItems = await models.DocumentItems.findAll({
              where: {
                companyId,
                documentNumber: ind_number
              }
            });

            const isOldIndent = oldIndentNumbers.includes(ind_number);
            const isNewIndent = newIndentNumbers.includes(ind_number);

            for (const prItem of purchaseRequestItems) {
              const key = prItem.uniqueId || prItem.itemId;

              const oldQtyInPRUnit = (isOldIndent && oldItemsMap[key])
                ? oldItemsMap[key].quantity * (oldItemsMap[key].conversionFactor / (prItem.conversionFactor || 1))
                : 0;

              const newQtyInPRUnit = (isNewIndent && newItemsMap[key])
                ? newItemsMap[key].quantity * (newItemsMap[key].conversionFactor / (prItem.conversionFactor || 1))
                : 0;

              const delta = newQtyInPRUnit - oldQtyInPRUnit;

              if (delta !== 0) {
                let updatedReceivedToday = (prItem.receivedToday || 0) + delta;
                if (updatedReceivedToday < 0) updatedReceivedToday = 0;
                if (updatedReceivedToday > prItem.quantity) updatedReceivedToday = prItem.quantity;

                await prItem.update({ receivedToday: updatedReceivedToday });
              }
            }

            let requestStatus = purchaseRequest.status, isPartial = false;
            for (const prItem of purchaseRequestItems) {
              if (prItem.quantity > prItem.receivedToday) {
                isPartial = true;
                if (requestStatus == 1 || requestStatus == 16) {
                  requestStatus = 14;
                }
                break;
              }
            }
            if (!isPartial) {
              if (requestStatus == 1 || requestStatus == 14) {
                requestStatus = 16;
              }
              else if (requestStatus == 15) requestStatus = 17;
            } else {
              let allZero = true;
              for (const prItem of purchaseRequestItems) {
                if (prItem.receivedToday > 0) {
                  allZero = false;
                  break;
                }
              }
              if (allZero) {
                if (requestStatus == 14 || requestStatus == 16) {
                  requestStatus = 1;
                } else if (requestStatus == 17) {
                  requestStatus = 15;
                }
              }
            }
            await purchaseRequest.update({ status: requestStatus });
          }
        }
      }
    }

    await document.update({
      documentType,
      documentNumber,
      buyerName,
      documentTo,
      buyerBillingAddress,
      advancePayment,
      GSTValue,
      buyerGSTNumber,
      supplierGSTNumber,
      is_refered,
      buyerDeliveryAddress,
      buyerContactNumber,
      buyerEmail,
      supplierName,
      supplierBillingAddress,
      supplierDeliverAddress,
      supplierContactNo,
      supplierEmail,
      documentDate,
      ammendment,
      deliveryDate,
      ServiceConfirmationNumber,
      ServiceConfirmationDate,
      paymentTerm,
      store,
      rejectedStore,
      enquiryNumber,
      enquiryDate,
      logisticDetailsId,
      additionalDetails,
      signature,
      companyId,
      status: requestForApproval ? 29 : status,
      ip_address,
      paymentDate,
      POCName,
      POCNumber,
      POCDate,
      OCNumber,
      OCDate,
      transporterName,
      TGNumber,
      TDNumber,
      TDDate,
      VehicleNumber,
      replyDate,
      Attention,
      invoiceNumber,
      invoiceDate,
      billDate,
      returnRecieveDate,
      creditNoteNumber,
      creditNotedate,
      quotationNumber,
      quotationDate,
      orderConfirmationNumber,
      orderConfirmationDate,
      purchaseOrderNumber,
      purchaseOrderDate,
      grn_number,
      grn_Date: grn_number ? grn_Date : null,
      qualityReportNumber,
      qualityReportDate: qualityReportNumber ? qualityReportDate : null,
      indent_number,
      indent_date,
      supplier_invoice_number,
      supplier_invoice_date,
      challan_number,
      challan_date,
      debit_note_number,
      debit_note_date,
      performaInvoiceNumber,
      salesReturnNumber,
      salesReturnDate,
      performaInvoiceDate,
      pay_to_transporter,
      inspection_date,
      BuyerPANNumber,
      isRounded,
      tcsData,
      addStockOn,
      purpose,
      requiredDate,
      requestedBy,
      department,
      showUnits,
      supplyState,
      customFields,
      customForms,
      isMultiCurrency,
      exchangeRate,
      currencyCode,
      portOfLoading,
      portOfDischarge,
      countryOfOrigin,
      countryOfDischarge,
      finalDestination,
      countryOfFinalDestination,
      lcNumber,
      lcIssueBank,
      lutNumber,
      lutValidTill,
      containerNumber,
      endUserCode,
      supplyType,
      submissionDeadline,
      rfqNumber,
      ...(Array.isArray(companies) && companies.length > 0 ? {
        rfqDetails: {
          companies: companies || []
        }
      } : {})
    });

    await models.CompanyTermsCondition.destroy({
      where: {
        companyId,
        documentNumber
      }
    });

    const companyTermsCondition = await models.CompanyTermsCondition.create({
      companyId: companyId,
      termsCondition: termsCondition || [],
      ip_address: ip_address,
      documentNumber: document.documentNumber,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    companyTermsCondition?.id && await models.Documents.update({
      companyTermsConditionId: companyTermsCondition.id
    }, {
      where: {
        companyId,
        documentNumber
      }
    });
    await Promise.all([
      models.DocumentItems.destroy({
        where: {
          companyId,
          documentNumber
        }
      }),
      models.DocumentAdditionalCharges.destroy({
        where: {
          companyId,
          documentNumber
        }
      }),
      models.DocumentBankDetails.destroy({
        where: {
          companyId,
          documentNumber
        }
      }),
      models.DocumentAttachments.destroy({
        where: {
          companyId,
          documentNumber
        }
      }),
      models.DocumentComments.destroy(
        {
          where: { documentId: document.id },
        })
    ]);

    await Promise.all([
      models.DocumentItems.bulkCreate(
        items.map(item => {
          return ({
            documentNumber: document.documentNumber,
            companyId: companyId,
            itemId: item.itemId,
            itemName: item.itemName,
            HSN: item.HSN,
            UOM: item.UOM,
            quantity: item.quantity,
            price: item.price,
            discountOne: item.discountOne,
            discountTwo: item.discountTwo,
            totalDiscount: item.totalDiscount,
            taxType: item.taxType,
            tax: item.tax,
            totalTax: item.totalTax,
            totalBeforeTax: item.totalBeforeTax,
            totalAfterTax: item.totalAfterTax,
            receivedToday: item.receivedToday || 0,
            pendingQuantity: documentType === "Sales Order" ? 0 : (item.pendingQuantity || 0),
            receivedQuantity: (item.receivedQuantity || 0),
            auQuantity: item?.auQuantity,
            alternateUnit: item?.alternateUnit,
            conversionFactor: item?.conversionFactor,
            ServiceID: item?.ServiceID,
            ServiceName: item?.ServiceName,
            additionalDetails: item?.additionalDetails,
            customFields: item?.customFields,
            customForms: item?.customForms,
            imageUrl: item?.imageUrl,
            category: item?.category,
            store: item?.store,
            poNumbers: documentType === 'Invoice' ? item?.poNumbers ? item.poNumbers : null : null,
            uniqueId: item?.uniqueId || crypto.randomUUID(),
            packagingData: item?.packagingData || null
          })
        })
      ),
      models.DocumentAdditionalCharges.bulkCreate(
        additionalCharges?.filter((charge) => charge?.chargingFor)?.map(charge => ({
          companyId: companyId,
          documentNumber: document.documentNumber,
          chargingFor: charge.chargingFor,
          price: charge.price,
          tax: charge.tax,
          total: charge.total,
          status: charge.status,
          ip_address: charge.ip_address
        }))
      ),
      models.DocumentBankDetails.create({
        documentNumber: document.documentNumber,
        companyId: companyId,
        bankName: bankDetails.bankName || null,
        accountName: bankDetails.accountName || null,
        accountNumber: bankDetails.accountNumber || null,
        branch: bankDetails.branch || null,
        IFSCCode: bankDetails.IFSCCode || null,
        MICRCode: bankDetails.MICRCode || null,
        address: bankDetails.address || null,
        SWIFTCode: bankDetails.SWIFTCode || null,
        status: bankDetails.status || 1,
        ip_address: bankDetails.ip_address || null,
        achRoutingNumber: bankDetails.achRoutingNumber || null,
        fedwireRoutingNumber: bankDetails.fedwireRoutingNumber || null,

      }),
      models.DocumentAttachments.bulkCreate(
        attachments.map(attachment => ({
          documentNumber: document.documentNumber,
          companyId: companyId,
          attachmentName: attachment
        }))
      ),
      models.DocumentComments.create(
        {
          documentId: document.id,
          commentText: documentComments,
          createdBy: createdBy,
          createdAt: new Date(),
          updatedAt: new Date()
        }),
    ]);

    res.status(200).json({ message: 'Document Updated Successfully' });

  } catch (error) {
    console.log(error);
    res.status(400).json({
      message: 'Something went wrong',
      error
    });
  }

}

async function getServiceChallanItems(req, res) {
  const { serviceOrderNumber, companyId, grn } = req.body;
  try {
    const production = await models.Production.findOne({
      where: {
        serviceOrderNumber: serviceOrderNumber,
        companyId: Number(companyId)
      }, raw: true
    });
    if (!production) {
      return res.status(200).json({
        data: []
      });
    }

    const productionRawMaterial = !grn ? await models.ProductionRawMaterials.findAll({
      where: {
        productionId: production.id
      }, raw: true
    }) : await models.ProductionFinishedGoods.findAll({
      where: {
        productionId: production.id
      }, raw: true
    })

    res.status(200).json({
      data: productionRawMaterial
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Something went wrong.' });
  }
}

async function approveDocument(req, res) {
  const transaction = await models.sequelize.transaction();
  try {
    const { isApproved, documentNumber, companyId, userId, reduceStockOnIV, reduceStockOnDC, approvedBy } = req.body;
    if (!isApproved) {
      await models.Documents.update({ status: 30, approvedBy: approvedBy }, {
        where: {
          companyId: Number(companyId),
          documentNumber
        },
        transaction
      });
      await transaction.commit();
      return res.status(200).json({
        message: 'Document Status Updated.'
      });
    } else {
      const document = await models.Documents.findOne({
        where: {
          companyId: Number(companyId),
          documentNumber
        },
        transaction
      });

      if (!document) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Document not found' });
      }

      const approvalSettings = await models.Settings.findOne({
        where: { companyId: Number(companyId) },
        raw: true,
        transaction
      });

      if (approvalSettings?.twoStepDocumentApproval) {
        const actingUserId = Number(approvedBy || userId);
        const actingUser = actingUserId
          ? await models.Users.findOne({
              where: { id: actingUserId },
              attributes: ['id', 'role'],
              raw: true,
              transaction
            })
          : null;
        const isAdmin = actingUser?.role == 1 || actingUser?.role == 2;
        const userApprovalPerm = !isAdmin && actingUserId
          ? await models.DocumentApproval.findOne({
              where: { companyId: Number(companyId), userId: actingUserId },
              raw: true,
              transaction
            })
          : null;

        if (document.status === 29) {
          const level1Docs = isValidJSON(userApprovalPerm?.documents) || [];
          if (!isAdmin && !level1Docs.includes(document.documentType)) {
            await transaction.rollback();
            return res.status(403).json({
              message: 'You do not have Level 1 approval permission for this document.'
            });
          }

          await models.Documents.update(
            {
              status: 51,
              level1ApprovedBy: actingUserId || null,
              level1ApprovedAt: new Date()
            },
            {
              where: {
                companyId: Number(companyId),
                documentNumber
              },
              transaction
            }
          );
          await transaction.commit();
          return res.status(200).json({
            message: 'Document approved at Level 1 and sent for Top-Level Approval.',
            approvalStep: 1
          });
        }

        if (document.status === 51) {
          const topLevelDocs = isValidJSON(userApprovalPerm?.topLevelDocuments) || [];
          if (!isAdmin && !topLevelDocs.includes(document.documentType)) {
            await transaction.rollback();
            return res.status(403).json({
              message: 'You do not have Top-Level approval permission for this document.'
            });
          }
        }
      }

      const items = await models.DocumentItems.findAll({
        where: {
          companyId,
          documentNumber
        },
        transaction
      });

      // --- Handle Parent Document Linking (linkedDocuments JSON field) ---
      const docType = document.documentType;

      // 1. Sales Lead linking
      if (["Sales Quotation"].includes(docType) && document.enquiryNumber) {
        const salesLead = await models.Documents.findOne({
          where: { companyId, documentNumber: document.enquiryNumber, documentType: 'Sales Lead' },
          transaction
        });
        if (salesLead) {
          const linkedDocs = isValidJSON(salesLead.linkedDocuments) || [];
          if (!linkedDocs.includes(documentNumber)) {
            linkedDocs.push(documentNumber);
            await salesLead.update({ linkedDocuments: linkedDocs }, { transaction });
          }
        }
      }

      // 2. Sales Quotation linking
      if (["Sales Order"].includes(docType) && document.quotationNumber) {
        const salesQuotation = await models.Documents.findOne({
          where: { companyId, documentNumber: document.quotationNumber, documentType: 'Sales Quotation' },
          transaction
        });
        if (salesQuotation) {
          const linkedDocs = isValidJSON(salesQuotation.linkedDocuments) || [];
          if (!linkedDocs.includes(documentNumber)) {
            linkedDocs.push(documentNumber);
            await salesQuotation.update({ linkedDocuments: linkedDocs }, { transaction });
          }
        }
      }

      // 3. Sales Order linking
      if (
        ["Delivery Challan", "Proforma Invoice", "Invoice", "Debit Note", "Credit Note", "Sales Return", "Stock Transfer Delivery Challan"]
          .includes(docType) &&
        document.orderConfirmationNumber
      ) {
        const salesOrder = await models.Documents.findOne({
          where: { companyId, documentNumber: document.orderConfirmationNumber, documentType: 'Sales Order' },
          transaction
        });
        if (salesOrder) {
          const linkedDocs = isValidJSON(salesOrder.linkedDocuments) || [];
          if (!linkedDocs.includes(documentNumber)) {
            linkedDocs.push(documentNumber);
            await salesOrder.update({ linkedDocuments: linkedDocs }, { transaction });
          }
        }
      }

      // 4. Purchase Request linking
      if (["Purchase Order"].includes(docType) && document.indent_number) {
        const indent_numbers = document.indent_number.split(',');
        for (const ind_number of indent_numbers) {
          const purchaseRequest = await models.Documents.findOne({
            where: { companyId, documentNumber: ind_number, documentType: 'Purchase Request' },
            transaction
          });
          if (purchaseRequest) {
            const linkedDocs = isValidJSON(purchaseRequest.linkedDocuments) || [];
            if (!linkedDocs.includes(documentNumber)) {
              linkedDocs.push(documentNumber);
              await purchaseRequest.update({ linkedDocuments: linkedDocs }, { transaction });
            }
          }
        }
      }

      // 5. Purchase Order linking
      if (
        ["Purchase Invoice", "Goods Received Note", "Purchase Credit Note", "Purchase Debit Note", "Quality Report", "Purchase Return"]
          .includes(docType) &&
        document.purchaseOrderNumber
      ) {
        const purchaseOrder = await models.Documents.findOne({
          where: { companyId, documentNumber: document.purchaseOrderNumber, documentType: 'Purchase Order' },
          transaction
        });
        if (purchaseOrder) {
          const linkedDocs = isValidJSON(purchaseOrder.linkedDocuments) || [];
          if (!linkedDocs.includes(documentNumber)) {
            linkedDocs.push(documentNumber);
            await purchaseOrder.update({ linkedDocuments: linkedDocs }, { transaction });
          }
        }
      }

      // RFQ linking
      if (document.rfqNumber) {
        const rfqDoc = await models.Documents.findOne({
          where: {
            companyId,
            documentNumber: document.rfqNumber,
            documentType: {
              [Op.in]: ['Request for Quotation', 'Request For Quotation']
            }
          },
          transaction
        });
        if (rfqDoc) {
          const linkedDocs = isValidJSON(rfqDoc.linkedDocuments) || [];
          if (!linkedDocs.includes(documentNumber)) {
            linkedDocs.push(documentNumber);
            await rfqDoc.update({ linkedDocuments: linkedDocs }, { transaction });
          }
        }
      }

      // 6. Service Order linking
      if (
        ["Service Challan", "Service GRN", "Service QR", "Service Debit Note", "Service Credit Note", "Service Invoice", "Service Proforma Invoice"]
          .includes(docType) &&
        document.serviceOrderNumber
      ) {
        const serviceOrder = await models.Documents.findOne({
          where: { companyId, documentNumber: document.serviceOrderNumber, documentType: 'Service Order' },
          transaction
        });
        if (serviceOrder) {
          const linkedDocs = isValidJSON(serviceOrder.linkedDocuments) || [];
          if (!linkedDocs.includes(documentNumber)) {
            linkedDocs.push(documentNumber);
            await serviceOrder.update({ linkedDocuments: linkedDocs }, { transaction });
          }
        }
      }

      // 7. Service Confirmation linking
      if (
        ["Service Confirmation Challan", "Service Confirmation GRN", "Service Confirmation QR", "Service Confirmation Debit Note", "Service Confirmation Credit Note", "Service Confirmation Invoice", "Service Confirmation Proforma Invoice"]
          .includes(docType) &&
        document.ServiceConfirmationNumber
      ) {
        const serviceConfirmation = await models.Documents.findOne({
          where: { companyId, documentNumber: document.ServiceConfirmationNumber, documentType: 'Service Confirmation' },
          transaction
        });
        if (serviceConfirmation) {
          const linkedDocs = isValidJSON(serviceConfirmation.linkedDocuments) || [];
          if (!linkedDocs.includes(documentNumber)) {
            linkedDocs.push(documentNumber);
            await serviceConfirmation.update({ linkedDocuments: linkedDocs }, { transaction });
          }
        }
      }

      // --- Handle Service Documents Approval Logic ---
      if (document.documentType === "Service Order") {
        const production = await models.Production.findOne({
          where: {
            companyId: Number(companyId),
            serviceOrderNumber: documentNumber
          },
          raw: true,
          transaction
        });
        if (production) {
          let cost = items?.reduce((acc, curr) => {
            acc += Number(curr?.totalAfterTax || 0);
            return acc;
          }, 0);
          const additionalCharges = await models.DocumentAdditionalCharges.findAll({
            where: { companyId, documentNumber },
            transaction
          });
          if (Array.isArray(additionalCharges)) {
            for (const element of additionalCharges) {
              cost += Number(element.total || 0);
            }
          }
          const productionFG = await models.ProductionFinishedGoods.findOne({
            where: { productionId: production.id },
            transaction
          });
          if (productionFG) {
            await productionFG.update({ cost: ((productionFG.cost || 0) + cost) }, { transaction });
          }
        }
      }

      if (document.documentType === "Service Challan") {
        if (document.serviceOrderNumber) {
          const production = await models.Production.findOne({
            where: {
              companyId: Number(companyId),
              serviceOrderNumber: document.serviceOrderNumber
            },
            raw: true,
            transaction
          });
          if (production) {
            const itemsMap = items?.reduce((acc, curr) => {
              acc[curr.itemId] = curr.quantity;
              return acc;
            }, {});
            let cost = 0;
            const itemsPriceMap = items?.reduce((acc, curr) => {
              acc[curr.itemId] = curr.price;
              cost += Number(curr?.totalAfterTax || 0);
              return acc;
            }, {});

            const additionalCharges = await models.DocumentAdditionalCharges.findAll({
              where: { companyId, documentNumber },
              transaction
            });
            if (Array.isArray(additionalCharges)) {
              for (const element of additionalCharges) {
                cost += Number(element.total || 0);
              }
            }

            const productionRawMaterial = await models.ProductionRawMaterials.findAll({
              where: { productionId: production.id },
              transaction
            });
            for (const element of productionRawMaterial) {
              if (itemsMap[element.itemId]) {
                await element.update({
                  consumedQuantity: (element.consumedQuantity || 0) + Number(itemsMap[element.itemId]),
                  averagePrice: (element?.averagePrice || 0) + (Number(itemsMap[element.itemId]) * itemsPriceMap[element.itemId])
                }, { transaction });
              }
            }
            const productionFG = await models.ProductionFinishedGoods.findOne({
              where: { productionId: production.id },
              transaction
            });
            if (productionFG) {
              await productionFG.update({ cost: ((productionFG.cost || 0) + cost) }, { transaction });
            }
          }
        }
      }

      if (document.documentType === "Service Challan" || document.documentType === "Service Confirmation Challan") {
        const settings = await models.Settings.findOne({
          where: { companyId: Number(companyId) },
          raw: true,
          transaction
        });
        const approvalCount = await models.InventoryApproval.count({
          where: { companyId },
          transaction
        });
        const approval = await models.InventoryApproval.create({
          approvalId: `INA${approvalCount + 1}`,
          documentType: document.documentType,
          documentNumber,
          approvalStatus: settings?.['serviceDocument'] == 'manual' ? 'Pending' : 'Auto Approved',
          requestedBy: document.createdBy,
          companyId: companyId,
          status: 1,
          approvedBy: null
        }, { transaction });

        for (const element of items) {
          const storeId = await models.Store.findOne({
            where: {
              name: element.store || document.store,
              companyId
            },
            transaction
          });
          let remainingQuantity = (element.quantity * (element?.conversionFactor || 1));

          if (settings?.['serviceDocument'] != 'manual') {
            const item = await models.Items.findOne({
              where: { itemId: element.itemId, companyId },
              transaction
            });
            const existingStock = await models.StoreItems.findAll({
              where: { storeId: storeId?.id, itemId: item?.id },
              order: [['createdAt', 'ASC']],
              transaction
            });
            for (const stock of existingStock) {
              if (remainingQuantity <= 0) break;
              if (stock.quantity <= 0) continue;
              const deductQty = Math.min(stock.quantity, remainingQuantity);
              remainingQuantity -= deductQty;

              await models.StoreItems.update(
                { quantity: (stock.quantity - deductQty) },
                { where: { id: stock.id }, transaction }
              );
              await models.StockTransfer.create({
                transferNumber: element.transferNumber || generateTransferNumber(),
                fromStoreId: storeId?.id || null,
                itemId: item.id,
                quantity: deductQty * -1,
                toStoreId: null,
                transferDate: new Date().toISOString(),
                transferredBy: userId,
                comment: '',
                companyId,
                price: element.price / (element.conversionFactor || 1),
                documentNumber,
                documentType: document.documentType,
                actualPrice: stock.price,
                approvalId: approval.id,
                quantityForApproval: (element.quantity * (element?.conversionFactor || 1))
              }, { transaction });
            }
          } else {
            const item = await models.Items.findOne({
              where: { itemId: element.itemId, companyId },
              transaction
            });
            await models.StockTransfer.create({
              transferNumber: element.transferNumber || generateTransferNumber(),
              fromStoreId: storeId?.id || null,
              itemId: item?.id || null,
              quantity: null,
              toStoreId: null,
              transferDate: new Date().toISOString(),
              transferredBy: userId,
              comment: '',
              companyId,
              price: element.price / (element.conversionFactor || 1),
              documentNumber,
              documentType: document.documentType,
              actualPrice: element.price / (element.conversionFactor || 1),
              approvalId: approval.id,
              quantityForApproval: element.quantity * (element?.conversionFactor || 1)
            }, { transaction });
          }
        }
      }

      if (document.documentType === 'Service Grn' || document.documentType === 'Service Qr') {
        const serviceChallan = await models.Documents.findOne({
          where: {
            companyId,
            documentNumber: document.challan_number,
            documentType: documentTypes.serviceChallan
          },
          transaction
        });

        if (serviceChallan && (serviceChallan.addStockOn === 'GRN' || document.documentType === documentTypes.serviceQr)) {
          let finishedGoodRec = null;
          if (document.serviceOrderNumber) {
            const production = await models.Production.findOne({
              where: {
                serviceOrderNumber: document.serviceOrderNumber,
                companyId: Number(companyId)
              },
              transaction
            });
            if (production) {
              finishedGoodRec = await models.ProductionFinishedGoods.findOne({
                where: { productionId: production.id },
                transaction
              });
            }
          }

          if (document.documentType === 'Service Grn') {
            await models.Documents.update({ addStockOn: 'GRN' }, {
              where: { documentNumber, companyId },
              transaction
            });
          }

          const settings = await models.Settings.findOne({
            where: { companyId: Number(companyId) },
            raw: true,
            transaction
          });
          const approvalCount = await models.InventoryApproval.count({
            where: { companyId },
            transaction
          });
          const approval = await models.InventoryApproval.create({
            approvalId: `INA${approvalCount + 1}`,
            documentType: document.documentType,
            documentNumber,
            approvalStatus: settings?.['serviceDocument'] == 'manual' ? 'Pending' : 'Auto Approved',
            requestedBy: document.createdBy,
            companyId: companyId,
            status: 1,
            approvedBy: null
          }, { transaction });

          const existingItems = await models.Items.findAll({ where: { companyId: Number(companyId) }, transaction });
          const stores = await models.Store.findAll({ where: { companyId: Number(companyId) }, transaction });
          const itemsMap = new Map(existingItems.map(existingItem => [existingItem.itemId, existingItem.id]));
          const storesMap = new Map(stores.map(store => [store.name, store.id]));

          for (const element of items) {
            if (element.receivedToday) {
              const quantityForApproval = (element.receivedToday * (element.conversionFactor || (document.showUnits == 0 ? element.quantity / element.auQuantity : 1))) || 0;
              const price = (!finishedGoodRec ? element.price : (finishedGoodRec.cost || 0) / finishedGoodRec.quantity) / (element.conversionFactor || (document.showUnits == 0 ? element.quantity / element.auQuantity : 1));
              const storeId = storesMap.get(element.store || document.store) || null;

              if (settings?.['serviceDocument'] != 'manual') {
                await models.StoreItems.create({
                  storeId,
                  itemId: itemsMap.get(element.itemId) || null,
                  quantity: quantityForApproval,
                  status: 1,
                  addedBy: document.createdBy,
                  price,
                  documentNumber,
                  approvalId: approval.id,
                  quantityForApproval
                }, { transaction });

                await models.StockTransfer.create({
                  transferNumber: element.transferNumber || generateTransferNumber(),
                  fromStoreId: null,
                  itemId: itemsMap.get(element.itemId) || null,
                  quantity: quantityForApproval,
                  toStoreId: storeId,
                  transferDate: new Date().toISOString(),
                  transferredBy: document.createdBy,
                  comment: '',
                  companyId,
                  price,
                  documentNumber,
                  documentType: document.documentType,
                  approvalId: approval.id,
                  quantityForApproval
                }, { transaction });
              } else {
                await models.StoreItems.create({
                  storeId,
                  itemId: itemsMap.get(element.itemId) || null,
                  quantity: 0,
                  status: 1,
                  addedBy: document.createdBy,
                  price,
                  documentNumber,
                  approvalId: approval.id,
                  quantityForApproval
                }, { transaction });

                await models.StockTransfer.create({
                  transferNumber: element.transferNumber || generateTransferNumber(),
                  fromStoreId: null,
                  itemId: itemsMap.get(element.itemId) || null,
                  quantity: null,
                  toStoreId: storeId,
                  transferDate: new Date().toISOString(),
                  transferredBy: document.createdBy,
                  comment: '',
                  companyId,
                  price,
                  documentNumber,
                  documentType: document.documentType,
                  approvalId: approval.id,
                  quantityForApproval
                }, { transaction });
              }
            }
          }

          if (document.documentType === 'Service Qr') {
            for (const element of items) {
              if (element.pendingQuantity) {
                const quantityForApproval = (element.pendingQuantity * (element.conversionFactor || (document.showUnits == 0 ? element.quantity / element.auQuantity : 1))) || 0;
                const price = element.price / (element.conversionFactor || (document.showUnits == 0 ? element.quantity / element.auQuantity : 1));
                const storeId = storesMap.get(document.rejectedStore) || null;

                if (settings?.['serviceDocument'] != 'manual') {
                  await models.StoreItems.create({
                    storeId,
                    itemId: itemsMap.get(element.itemId) || null,
                    quantity: quantityForApproval,
                    status: 1,
                    addedBy: document.createdBy,
                    price,
                    isRejected: true,
                    documentNumber,
                    approvalId: approval.id,
                    quantityForApproval
                  }, { transaction });

                  await models.StockTransfer.create({
                    transferNumber: generateTransferNumber(),
                    fromStoreId: null,
                    itemId: itemsMap.get(element.itemId) || null,
                    quantity: quantityForApproval,
                    toStoreId: storeId,
                    transferDate: new Date().toISOString(),
                    transferredBy: document.createdBy,
                    comment: '',
                    companyId,
                    price,
                    documentNumber,
                    documentType: document.documentType,
                    isRejected: true,
                    approvalId: approval.id,
                    quantityForApproval
                  }, { transaction });
                } else {
                  await models.StoreItems.create({
                    storeId,
                    itemId: itemsMap.get(element.itemId) || null,
                    quantity: 0,
                    status: 1,
                    addedBy: document.createdBy,
                    price,
                    isRejected: true,
                    documentNumber,
                    approvalId: approval.id,
                    quantityForApproval
                  }, { transaction });

                  await models.StockTransfer.create({
                    transferNumber: generateTransferNumber(),
                    fromStoreId: null,
                    itemId: itemsMap.get(element.itemId) || null,
                    quantity: 0,
                    toStoreId: storeId,
                    transferDate: new Date().toISOString(),
                    transferredBy: document.createdBy,
                    comment: '',
                    companyId,
                    price,
                    documentNumber,
                    documentType: document.documentType,
                    isRejected: true,
                    approvalId: approval.id,
                    quantityForApproval
                  }, { transaction });
                }
              }
            }
          }
        }

        if (document.serviceOrderNumber && serviceChallan) {
          const production = await models.Production.findOne({
            where: {
              companyId: Number(companyId),
              serviceOrderNumber: document.serviceOrderNumber
            },
            transaction
          });
          if (production) {
            const finishedGoods = await models.ProductionFinishedGoods.findAll({
              where: { productionId: production.id },
              transaction
            });
            for (const fg of finishedGoods) {
              if (document.documentType === 'Service Grn') {
                await fg.update({
                  producedQuantity: (fg.producedQuantity || 0) + (items[0]?.receivedToday || 0),
                  passedQuantity: (fg.passedQuantity || 0) + Number(serviceChallan.addStockOn === 'GRN' ? (items[0]?.receivedToday || 0) : 0),
                }, { transaction });
              } else {
                await fg.update({
                  passedQuantity: (fg?.passedQuantity || 0) + Number(items[0]?.receivedToday || 0),
                  rejectQuantity: (fg?.rejectQuantity || 0) + Number(items[0]?.pendingQuantity || 0)
                }, { transaction });
              }
              if (fg.passedQuantity >= fg.quantity) {
                await production.update({ status: 4 }, { transaction });
              }
            }
          }
        }
      }

      if (document.documentType === 'Service Confirmation Grn' || document.documentType === 'Service Confirmation Qr') {
        if (document.addStockOn === 'GRN' || document.documentType === 'Service Confirmation Qr') {
          const settings = await models.Settings.findOne({
            where: { companyId: Number(companyId) },
            raw: true,
            transaction
          });
          const approvalCount = await models.InventoryApproval.count({
            where: { companyId },
            transaction
          });
          const approval = await models.InventoryApproval.create({
            approvalId: `INA${approvalCount + 1}`,
            documentType: document.documentType,
            documentNumber,
            approvalStatus: settings?.['serviceDocument'] == 'manual' ? 'Pending' : 'Auto Approved',
            requestedBy: document.createdBy,
            companyId: companyId,
            status: 1,
            approvedBy: null
          }, { transaction });

          const existingItems = await models.Items.findAll({ where: { companyId: Number(companyId) }, transaction });
          const stores = await models.Store.findAll({ where: { companyId: Number(companyId) }, transaction });
          const itemsMap = new Map(existingItems.map(existingItem => [existingItem.itemId, existingItem.id]));
          const storesMap = new Map(stores.map(store => [store.name, store.id]));

          for (const element of items) {
            if (element.receivedToday && element.type != 'Finished Good') {
              const quantityForApproval = (element.receivedToday * (element.conversionFactor || (document.showUnits == 0 ? element.quantity / element.auQuantity : 1))) || 0;
              const price = element.price / (element.conversionFactor || (document.showUnits == 0 ? element.quantity / element.auQuantity : 1));
              const storeId = storesMap.get(element.store || document.store) || null;

              if (settings?.['serviceDocument'] != 'manual') {
                await models.StoreItems.create({
                  storeId,
                  itemId: itemsMap.get(element.itemId) || null,
                  quantity: quantityForApproval,
                  status: 1,
                  addedBy: document.createdBy,
                  price,
                  documentNumber,
                  approvalId: approval.id,
                  quantityForApproval
                }, { transaction });

                await models.StockTransfer.create({
                  transferNumber: element.transferNumber || generateTransferNumber(),
                  fromStoreId: null,
                  itemId: itemsMap.get(element.itemId) || null,
                  quantity: quantityForApproval,
                  toStoreId: storeId,
                  transferDate: new Date().toISOString(),
                  transferredBy: document.createdBy,
                  comment: '',
                  companyId,
                  price,
                  documentNumber,
                  documentType: document.documentType,
                  approvalId: approval.id,
                  quantityForApproval
                }, { transaction });
              } else {
                await models.StoreItems.create({
                  storeId,
                  itemId: itemsMap.get(element.itemId) || null,
                  quantity: 0,
                  status: 1,
                  addedBy: document.createdBy,
                  price,
                  documentNumber,
                  approvalId: approval.id,
                  quantityForApproval
                }, { transaction });

                await models.StockTransfer.create({
                  transferNumber: element.transferNumber || generateTransferNumber(),
                  fromStoreId: null,
                  itemId: itemsMap.get(element.itemId) || null,
                  quantity: null,
                  toStoreId: storeId,
                  transferDate: new Date().toISOString(),
                  transferredBy: document.createdBy,
                  comment: '',
                  companyId,
                  price,
                  documentNumber,
                  documentType: document.documentType,
                  approvalId: approval.id,
                  quantityForApproval
                }, { transaction });
              }
            }
          }

          if (document.documentType === 'Service Confirmation Qr') {
            for (const element of items) {
              if (element.pendingQuantity && element.type != 'Finished Good') {
                const quantityForApproval = (element.pendingQuantity * (element.conversionFactor || (document.showUnits == 0 ? element.quantity / element.auQuantity : 1))) || 0;
                const price = element.price / (element.conversionFactor || (document.showUnits == 0 ? element.quantity / element.auQuantity : 1));
                const storeId = storesMap.get(document.rejectedStore) || null;

                if (settings?.['serviceDocument'] != 'manual') {
                  await models.StoreItems.create({
                    storeId,
                    itemId: itemsMap.get(element.itemId) || null,
                    quantity: quantityForApproval,
                    status: 1,
                    addedBy: document.createdBy,
                    price,
                    isRejected: true,
                    documentNumber,
                    approvalId: approval.id,
                    quantityForApproval
                  }, { transaction });

                  await models.StockTransfer.create({
                    transferNumber: generateTransferNumber(),
                    fromStoreId: null,
                    itemId: itemsMap.get(element.itemId) || null,
                    quantity: quantityForApproval,
                    toStoreId: storeId,
                    transferDate: new Date().toISOString(),
                    transferredBy: document.createdBy,
                    comment: '',
                    companyId,
                    price,
                    documentNumber,
                    documentType: document.documentType,
                    isRejected: true,
                    approvalId: approval.id,
                    quantityForApproval
                  }, { transaction });
                } else {
                  await models.StoreItems.create({
                    storeId,
                    itemId: itemsMap.get(element.itemId) || null,
                    quantity: 0,
                    status: 1,
                    addedBy: document.createdBy,
                    price,
                    isRejected: true,
                    documentNumber,
                    approvalId: approval.id,
                    quantityForApproval
                  }, { transaction });

                  await models.StockTransfer.create({
                    transferNumber: generateTransferNumber(),
                    fromStoreId: null,
                    itemId: itemsMap.get(element.itemId) || null,
                    quantity: 0,
                    toStoreId: storeId,
                    transferDate: new Date().toISOString(),
                    transferredBy: document.createdBy,
                    comment: '',
                    companyId,
                    price,
                    documentNumber,
                    documentType: document.documentType,
                    isRejected: true,
                    approvalId: approval.id,
                    quantityForApproval
                  }, { transaction });
                }
              }
            }
          }
        }
      }


      // Handle Sales Quotation Approval
      if (document?.documentType === documentTypes.salesQuotation && document?.enquiryNumber) {
        const existingDocument = await models.Documents.findOne({
          where: { documentNumber: document?.enquiryNumber, companyId },
          transaction
        });

        if (existingDocument) {
          await existingDocument.update({
            quotationNumber: documentNumber,
            is_refered: true,
            status: 8
          }, { transaction });
        }
      }

      // Handle Sales Order Approval
      if (document?.documentType === documentTypes.orderConfirmation && document?.quotationNumber) {
        const existingDocument = await models.Documents.findOne({
          where: { documentNumber: document?.quotationNumber, companyId },
          transaction
        });

        if (existingDocument) {
          await existingDocument.update({
            orderConfirmationNumber: documentNumber,
            is_refered: true,
            status: 9
          }, { transaction });
        }
      }

      // Handle Invoice Approval
      if (document?.documentType === documentTypes.invoice && document?.orderConfirmationNumber) {
        const existingDocument = await models.Documents.findOne({
          where: { documentNumber: document?.orderConfirmationNumber, companyId },
          transaction
        });
        if (existingDocument) {
          // Find all Document Items against orderConfirmationNumber 
          const documentItems = await models.DocumentItems.findAll({
            where: {
              companyId,
              documentNumber: document?.orderConfirmationNumber
            },
            transaction
          });

          // Create a map of documentsItems with Items id as key and quantity as value
          const documentsItemMap = documentItems?.reduce((acc, current) => {
            acc[current.itemId] = current.quantity;
            return acc;
          }, {});

          // find all previously created Delivery Challan or invoice against same orderConfirmationNumber
          const deliveryChallan = await models.Documents.findAll({
            where: {
              orderConfirmationNumber: document.orderConfirmationNumber,
              documentType: 'Invoice',
              companyId,
              status: {
                [Op.notIn]: [0, 2, 29, 30, 51]
              }
            },
            transaction
          });

          const documentNumbers = deliveryChallan.map(doc => doc.documentNumber);

          // find All Document Items against previously created delivery challan or Invoice
          const deliveryChallanItems = await models.DocumentItems.findAll({
            where: {
              documentNumber: documentNumbers,
              companyId
            },
            transaction
          });

          // Create deliverychallan or invoice items map where item id is key and quantity as value
          const deliveryChallanItemsMap = deliveryChallanItems?.reduce((acc, current) => {
            !acc[current?.itemId] ? acc[current?.itemId] = current.quantity : acc[current?.itemId] += current.quantity;
            return acc;
          }, {});
          // // Add quantity of existing items in dellivery challan items map
          for (const item of items) {
            if (deliveryChallanItemsMap[item.itemId]) deliveryChallanItemsMap[item.itemId] += Number(item.quantity);
            else deliveryChallanItemsMap[item.itemId] = Number(item.quantity);
          }

          let statusCode = 0, handleStatus = existingDocument.status;

          // comapare documentsItem map and delivery challam items map 
          for (const elem of Object.keys(documentsItemMap)) {
            if (documentsItemMap[elem] > deliveryChallanItemsMap[elem] || !deliveryChallanItemsMap[elem]) {
              statusCode = document.documentType === documentTypes.invoice ? 12 : 10;
              break;
            }
          }

          if (!statusCode) {
            // handle completely billing status
            if (existingDocument.status === 1 || existingDocument.status === 12) {
              handleStatus = 13;
            }
            // handle partially delivered completely billed
            if (existingDocument.status === 10 || existingDocument.status == 19) {
              handleStatus = 20;
            }
            // handle completely delivered completely billed
            if (existingDocument.status === 11 || existingDocument.status === 21) {
              handleStatus = 22;
            }
          }
          else {
            // handle partially billing status
            if (existingDocument.status === 1 || existingDocument.status === 12) {
              handleStatus = 12;
            }
            // handle partially delivered partially billed
            if (existingDocument.status === 10) {
              handleStatus = 19;
            }
            // handle completely delivered partially billed
            if (existingDocument.status === 11) {
              handleStatus = 21;
            }
          }

          // update the status accordingly
          await existingDocument.update({
            status: handleStatus
          }, { transaction });
        }
      }

      if (
        (document?.documentType === documentTypes.invoice && reduceStockOnIV === "true") ||
        (document?.documentType === documentTypes.deliveryChallan && reduceStockOnDC === "true")
      ) {
        const settings = await models.Settings.findOne({
          where: { companyId: Number(companyId) },
          raw: true,
          transaction
        });
        const approvalCount = await models.InventoryApproval.count({
          where: { companyId },
          transaction
        });
        const approval = await models.InventoryApproval.create({
          approvalId: `INA${approvalCount + 1}`,
          documentType: document.documentType,
          documentNumber,
          approvalStatus: settings?.['salesDocument'] == 'manual' ? 'Pending' : 'Auto Approved',
          requestedBy: document.createdBy || userId,
          companyId: companyId,
          status: 1,
          approvedBy: null
        }, { transaction });

        for (const element of items) {
          const storeId = await models.Store.findOne({
            where: {
              name: element?.store || document.store,
              companyId
            },
            transaction
          });
          if (settings?.['salesDocument'] != 'manual') {
            let price = 0;
            let remainingQuantity = (element.quantity * (element?.conversionFactor || 1));
            const item = await models.Items.findOne({
              where: { itemId: element.itemId, companyId },
              transaction
            });
            const existingStock = await models.StoreItems.findAll({
              where: { storeId: storeId?.id, itemId: item?.id },
              order: [['createdAt', 'ASC']],
              transaction
            });
            for (const stock of existingStock) {
              if (remainingQuantity <= 0) break;
              if (stock.quantity <= 0) continue;
              const deductQty = Math.min(stock.quantity, remainingQuantity);
              remainingQuantity -= deductQty;

              await models.StoreItems.update(
                { quantity: (stock.quantity - deductQty) },
                { where: { id: stock.id }, transaction }
              );
              await models.StockTransfer.create({
                transferNumber: element.transferNumber || generateTransferNumber(),
                fromStoreId: storeId?.id || null,
                itemId: item?.id || null,
                quantity: deductQty * -1,
                toStoreId: null,
                transferDate: new Date().toISOString(),
                transferredBy: userId,
                comment: '',
                companyId,
                price: element.price / (element.conversionFactor || 1),
                documentNumber: document.documentNumber,
                documentType: document.documentType,
                actualPrice: stock.price,
                approvalId: approval.id,
                quantityForApproval: element.quantity
              }, { transaction });
              price += (stock.price * deductQty);
            }
          } else {
            const item = await models.Items.findOne({
              where: { itemId: element.itemId, companyId },
              transaction
            });
            await models.StockTransfer.create({
              transferNumber: element.transferNumber || generateTransferNumber(),
              fromStoreId: storeId?.id || null,
              itemId: item?.id || null,
              quantity: null,
              toStoreId: null,
              transferDate: new Date().toISOString(),
              transferredBy: userId,
              comment: '',
              companyId,
              price: element.price / (element.conversionFactor || 1),
              documentNumber: document.documentNumber,
              documentType: document.documentType,
              actualPrice: element.price / (element.conversionFactor || 1),
              approvalId: approval.id,
              quantityForApproval: element.quantity * (element?.conversionFactor || 1)
            }, { transaction });
          }
        }
      }
      // Handle Purchase Order Approval
      if (document?.documentType === documentTypes.purchaseOrder && document?.indent_number) {
        const indent_numbers = document?.indent_number.split(',');
        const itemsMap = items.reduce((item, current) => {
          item[current.itemId] = current.quantity;
          return item;
        }, {});
        for (const ind_number of indent_numbers) {
          const purchaseRequest = await models.Documents.findOne({
            where: {
              companyId,
              documentNumber: ind_number
            },
            transaction
          });
          if (purchaseRequest) {
            const purchaseRequestItems = await models.DocumentItems.findAll({
              where: {
                companyId,
                documentNumber: ind_number
              },
              transaction
            });
            const purchaseRequestItemsMap = {};
            const consumeItemsMap = {};

            for (const current of purchaseRequestItems) {
              let quantity = 0, remaining = 0;
              if (current.receivedToday) quantity += current.receivedToday;
              if (itemsMap[current.itemId]) {
                if ((quantity + itemsMap[current.itemId]) > current.quantity) {
                  remaining = (quantity + itemsMap[current.itemId]) - current.quantity;
                  quantity = current.quantity;
                  current.receivedToday = quantity;
                  consumeItemsMap[current?.itemId] = itemsMap[current.itemId] - remaining;
                }
                else {
                  quantity += itemsMap[current.itemId];
                  current.receivedToday = quantity;
                }
              }

              itemsMap[current.itemId] && await current.update({ receivedToday: quantity }, { transaction });
              itemsMap[current.itemId] = remaining;
              if (purchaseRequestItemsMap[current.itemId]) {
                purchaseRequestItemsMap[current.itemId] += current.quantity;
              } else {
                purchaseRequestItemsMap[current.itemId] = current.quantity;
              }
            }

            let status = purchaseRequest.status, isPartial = false;
            for (const current of purchaseRequestItems) {
              if (current?.quantity > current?.receivedToday) {
                isPartial = true;
                if (status == 1) {
                  status = 14;
                }
                break;
              }
            }
            if (!isPartial) {
              if (status == 1 || status == 14) {
                status = 16;
              }
              else if (status == 15) status = 17;
            }
            await purchaseRequest.update({ status }, { transaction });
          }
        }
      }

      // Handle Purchase Invoice
      if ((document?.documentType === documentTypes.purchaseInvoice) && document?.purchaseOrderNumber) {
        const existingDocument = await models.Documents.findOne({
          where: { documentNumber: document?.purchaseOrderNumber, companyId },
          transaction
        });

        if (existingDocument) {
          const documentItems = await models.DocumentItems.findAll({
            where: {
              companyId,
              documentNumber: document.purchaseOrderNumber
            },
            transaction
          });
          const documentsItemMap = documentItems?.reduce((acc, current) => {
            const key = current?.uniqueId || current.itemId;
            acc[key] = Number(current.quantity) || 0;
            return acc;
          }, {}) || {};

          console.log('documentmap', documentsItemMap);

          const purchaseDoc = await models.Documents.findAll({
            where: {
              purchaseOrderNumber: document.purchaseOrderNumber,
              documentType: 'Purchase Invoice',
              companyId,
              documentNumber: { [Op.ne]: document.documentNumber },
              status: {
                [Op.notIn]: [0, 2, 29, 30, 51]
              }
            },
            transaction
          });

          const documentNumbers = purchaseDoc.map(doc => doc.documentNumber);

          const purchaseDocItems = await models.DocumentItems.findAll({
            where: {
              documentNumber: documentNumbers,
              companyId
            },
            transaction
          });

          const purchaseDocItemsMap = purchaseDocItems?.reduce((acc, current) => {
            const key = current?.uniqueId || current?.itemId;
            acc[key] = (acc[key] || 0) + Number(current.receivedToday || current.quantity || 0);
            return acc;
          }, {}) || {};

          // Add quantity of current items in purchase documents items map
          for (const item of items) {
            const key = item?.uniqueId || item.itemId;
            purchaseDocItemsMap[key] = (purchaseDocItemsMap[key] || 0) + Number(item.receivedToday || item.quantity || 0);
          }

          console.log('objectdata', purchaseDocItemsMap, documentsItemMap);
          let statusCode = 0;

          // compare documentsItem map and purchaseDoc items map
          for (const elem of Object.keys(documentsItemMap)) {
            const processedQty = purchaseDocItemsMap[elem] || 0;
            if (documentsItemMap[elem] > processedQty) {
              statusCode = 1;
              break;
            }
          }

          if (!statusCode) {
            for (const elem of Object.keys(documentsItemMap)) {
              const processedQty = purchaseDocItemsMap[elem] || 0;
              if (documentsItemMap[elem] < processedQty) {
                statusCode = 2;
                break;
              }
            }
          }

          const currStatus = existingDocument.status;

          // Current Receiving Dimension: None, PR (Partially Received), FR (Fully Received), ER (Excess Received)
          let recState = 'None';
          if ([4, 23, 26].includes(currStatus)) recState = 'PR';
          else if ([5, 24, 27].includes(currStatus)) recState = 'FR';
          else if ([6, 25, 28].includes(currStatus)) recState = 'ER';

          // Current Billing Dimension: None, PB (Partially Billed), CB (Completely Billed)
          const billState = statusCode === 1 ? 'PB' : 'CB';

          const statusMatrix = {
            'None_None': 1,
            'None_PB': 12,
            'None_CB': 13,
            'PR_None': 4,
            'PR_PB': 23,
            'PR_CB': 26,
            'FR_None': 5,
            'FR_PB': 24,
            'FR_CB': 27,
            'ER_None': 6,
            'ER_PB': 25,
            'ER_CB': 28
          };

          const handleStatus = statusMatrix[`${recState}_${billState}`] || currStatus;

          await existingDocument.update({
            status: handleStatus
          }, { transaction });
        }
      }

      if (document.documentType === documentTypes.purchaseInvoice) {
        const settings = await models.Settings.findOne({
          where: { companyId: Number(companyId) },
          raw: true,
          transaction
        });
        if (settings?.addStockOnPurchaseInvoice == 'true') {
          const approvalCount = await models.InventoryApproval.count({
            where: { companyId },
            transaction
          });
          const approval = await models.InventoryApproval.create({
            approvalId: `INA${approvalCount + 1}`,
            documentType: document.documentType,
            documentNumber,
            approvalStatus: settings?.['purchaseDocument'] == 'manual' ? 'Pending' : 'Auto Approved',
            requestedBy: document.createdBy || userId,
            companyId: companyId,
            status: 1,
            approvedBy: null
          }, { transaction });

          const existingItems = await models.Items.findAll({
            where: {
              companyId: Number(companyId),
              itemId: { [Op.in]: items.map(item => item.itemId) }
            },
            raw: true,
            transaction
          });
          const itemsMap = existingItems.reduce((acc, curr) => {
            acc[curr.itemId] = curr.id;
            return acc;
          }, {});

          const stores = await models.Store.findAll({
            where: { companyId: Number(companyId) },
            transaction
          });
          const storesMap = stores.reduce((acc, curr) => {
            acc[curr.name] = curr.id;
            return acc;
          }, {});

          for (const item of items) {
            if (item.quantity) {
              const storeId = storesMap[item.store || document.store] || null;
              const qty = (item.quantity * (item?.conversionFactor || (document.showUnits == 0 ? item.quantity / item.auQuantity : 1))) || 0;
              const price = item?.price / (item?.conversionFactor || (document.showUnits == 0 ? item.quantity / item.auQuantity : 1));

              if (settings?.['purchaseDocument'] != 'manual') {
                await models.StoreItems.create({
                  storeId,
                  itemId: itemsMap[item.itemId] || null,
                  quantity: qty,
                  status: 1,
                  addedBy: document.createdBy || approvedBy || userId,
                  price,
                  documentNumber: document.documentNumber,
                  approvalId: approval.id,
                  quantityForApproval: qty
                }, { transaction });

                await models.StockTransfer.create({
                  transferNumber: item.transferNumber || generateTransferNumber(),
                  fromStoreId: null,
                  itemId: itemsMap[item.itemId] || null,
                  quantity: qty,
                  toStoreId: storeId,
                  transferDate: new Date().toISOString(),
                  transferredBy: document.createdBy || approvedBy || userId,
                  comment: '',
                  companyId,
                  price,
                  documentNumber: document.documentNumber,
                  documentType: document.documentType,
                  approvalId: approval.id,
                  quantityForApproval: qty
                }, { transaction });
              } else {
                await models.StoreItems.create({
                  storeId,
                  itemId: itemsMap[item.itemId] || null,
                  quantity: 0,
                  status: 1,
                  addedBy: document.createdBy || approvedBy || userId,
                  price,
                  documentNumber: document.documentNumber,
                  approvalId: approval.id,
                  quantityForApproval: qty
                }, { transaction });

                await models.StockTransfer.create({
                  transferNumber: item.transferNumber || generateTransferNumber(),
                  fromStoreId: null,
                  itemId: itemsMap[item.itemId] || null,
                  quantity: null,
                  toStoreId: storeId,
                  transferDate: new Date().toISOString(),
                  transferredBy: document.createdBy || approvedBy || userId,
                  comment: '',
                  companyId,
                  price,
                  documentNumber: document.documentNumber,
                  documentType: document.documentType,
                  approvalId: approval.id,
                  quantityForApproval: qty
                }, { transaction });
              }
            }
          }
        }
      }

      await models.Documents.update({ status: 1, approvedBy: approvedBy || userId }, {
        where: {
          companyId: Number(companyId),
          documentNumber
        },
        transaction
      });

    }
    await transaction.commit();
    res.status(200).json({
      message: 'Document Status Updated.'
    });
  } catch (error) {
    if (transaction) {
      try {
        await transaction.rollback();
      } catch (rollbackErr) {
        console.error('Transaction rollback failed:', rollbackErr);
      }
    }
    console.log(error);
    res.status(500).json({
      message: 'Something went wrong',
      error
    });
  }
}

async function createEInvoice(req, res) {
  try {
    const { document, userName, password, gst, pin } = req.body;

    const docTypeMap = {
      Invoice: "INV",
      "Credit Note": "CRN",
      "Debit Note": "DBN",
      "Service Confirmation Invoice": "INV",
      "Service Confirmation Credit Note": "CRN",
      "Service Confirmation Debit Note": "DBN",
    };

    const documentType =
      docTypeMap?.[document?.documentType] || "INV";

    const isCreditNote = documentType === "CRN";

    const uoms = await models.UOM.findAll({
      where: {
        [Op.or]: [
          { companyId: document.companyId, status: 1 },
          { companyId: null, status: 0 },
        ],
      },
    });

    const uomMap = uoms.reduce((acc, curr) => {
      acc[curr.name] = curr.code;
      return acc;
    }, {});

    const authResponse = await axios.get(
      "https://api.perione.in/einvoice/authenticate",
      {
        params: {
          email: process.env.EMAIL,
        },
        headers: {
          client_id: process.env.CLIENT_ID,
          client_secret: process.env.CLIENT_SECRET,
          gstin: gst,
          username: userName,
          password: password,
          ip_address: "192.68.45.37",
        },
      }
    );

    const authToken = authResponse?.data?.data?.AuthToken;

    if (!authToken) {
      return res.status(400).json({
        message: "Failed to generate Auth Token",
        errors: authResponse?.data?.data || authResponse?.data,
      });
    }

    const round2 = (num) => {
      return Number(parseFloat(num || 0).toFixed(2));
    };

    const supplierAddress = isValidJSON(
      document?.supplierBillingAddress
    );

    const buyerBillingAddress = isValidJSON(document?.buyerBillingAddress);
    const buyerDeliveryAddress = isValidJSON(document?.buyerDeliveryAddress);
    const buyerAddress = buyerBillingAddress || buyerDeliveryAddress;

    const normalizeStr = (val) => (val || "").toString().trim().toLowerCase();
    const isDifferentParty = Boolean(
      buyerDeliveryAddress &&
      (
        (normalizeStr(buyerDeliveryAddress?.companyName) &&
          normalizeStr(buyerDeliveryAddress?.companyName) !== normalizeStr(document?.buyerName)) ||
        (normalizeStr(buyerDeliveryAddress?.gstNumber) &&
          normalizeStr(buyerDeliveryAddress?.gstNumber) !== normalizeStr(document?.buyerGSTNumber))
      )
    );
    const isDifferentAddress = Boolean(
      buyerDeliveryAddress &&
      buyerBillingAddress &&
      (
        normalizeStr(buyerDeliveryAddress?.addressLineOne) !== normalizeStr(buyerBillingAddress?.addressLineOne) ||
        normalizeStr(buyerDeliveryAddress?.city) !== normalizeStr(buyerBillingAddress?.city) ||
        normalizeStr(buyerDeliveryAddress?.state) !== normalizeStr(buyerBillingAddress?.state) ||
        normalizeStr(buyerDeliveryAddress?.pincode) !== normalizeStr(buyerBillingAddress?.pincode)
      )
    );
    const shouldIncludeShipDtls = Boolean(
      buyerDeliveryAddress && (isDifferentParty || isDifferentAddress)
    );

    const isIgst =
      document?.supplyState?.toLowerCase?.() !==
      supplierAddress?.state?.toLowerCase?.();

    const additionalCharges = Array.isArray(
      document?.additionalCharges
    )
      ? document.additionalCharges
      : [];

    const toNumber = (val) => {
      const num = Number(val);
      return isNaN(num) ? 0 : num;
    };

    const getSacCode = (chargingFor) => {
      const name = (chargingFor || "").toLowerCase();
      if (
        name.includes("ship") ||
        name.includes("freight") ||
        name.includes("delivery") ||
        name.includes("transport") ||
        name.includes("courier") ||
        name.includes("postage")
      ) {
        return "996511";
      }
      if (name.includes("pack")) {
        return "998540";
      }
      return "999799";
    };

    let AssVal = 0;
    let CgstVal = 0;
    let SgstVal = 0;
    let IgstVal = 0;
    let TotInvVal = 0;

    const items = (document?.items || []).map(
      (item, index) => {
        const qty = Number(item?.quantity || 1);
        const originalPrice = Number(
          item?.price || 0
        );
        const discountPercent = Number(
          item?.discountOne || 0
        );
        const safeDiscount = isNaN(
          discountPercent
        )
          ? 0
          : discountPercent;

        const discountedPrice =
          originalPrice *
          (1 - safeDiscount / 100);

        const taxRate = Number(
          item?.tax || 0
        );

        const isInclusive =
          item?.taxType === "Inclusive";

        let totalBeforeTax = 0;
        let totalTax = 0;
        let totalAfterTax = 0;

        if (isInclusive) {
          // final amount already includes tax

          totalAfterTax =
            qty * discountedPrice;

          totalBeforeTax =
            totalAfterTax /
            (1 + taxRate / 100);

          totalTax =
            totalAfterTax -
            totalBeforeTax;
        }

        else {
          totalBeforeTax =
            qty * discountedPrice;

          totalTax =
            (totalBeforeTax * taxRate) /
            100;

          totalAfterTax =
            totalBeforeTax + totalTax;
        }

        totalBeforeTax = round2(
          totalBeforeTax
        );

        totalTax = round2(totalTax);

        totalAfterTax = round2(
          totalAfterTax
        );

        const cgst = isIgst
          ? 0
          : round2(totalTax / 2);

        const sgst = isIgst
          ? 0
          : round2(totalTax / 2);

        const igst = isIgst
          ? totalTax
          : 0;

        AssVal += totalBeforeTax;
        CgstVal += cgst;
        SgstVal += sgst;
        IgstVal += igst;
        TotInvVal += totalAfterTax;

        return {
          SlNo: String(index + 1),
          IsServc: ["Service Confirmation Invoice",
            "Service Confirmation Credit Note",
            "Service Confirmation Debit Note"]?.includes(document?.documentType) ? "Y" : "N",
          PrdDesc:
            item?.itemName || item?.ServiceName,
          HsnCd: item?.HSN,
          Qty: qty,
          Unit:
            uomMap[item?.UOM] || "NOS",
          UnitPrice: round2(
            discountedPrice
          ),

          TotAmt: totalBeforeTax,
          AssAmt: totalBeforeTax,
          GstRt: taxRate,
          SgstAmt: sgst,
          CgstAmt: cgst,
          IgstAmt: igst,
          TotItemVal: totalAfterTax,
        };
      }
    );

    const additionalChargeTotals = {
      othChrg: 0,
    };

    additionalCharges?.filter((charge) => charge?.chargingFor)?.forEach((charge) => {
      const taxRate = toNumber(charge?.tax);
      const price = toNumber(charge?.price);
      const total = toNumber(charge?.total);

      if (taxRate > 0) {
        const totalBeforeTax = round2(price);
        const totalTax = round2((totalBeforeTax * taxRate) / 100);
        const totalAfterTax = round2(totalBeforeTax + totalTax);

        const cgst = isIgst ? 0 : round2(totalTax / 2);
        const sgst = isIgst ? 0 : round2(totalTax / 2);
        const igst = isIgst ? totalTax : 0;

        AssVal += totalBeforeTax;
        CgstVal += cgst;
        SgstVal += sgst;
        IgstVal += igst;
        TotInvVal += totalAfterTax;

        items.push({
          SlNo: String(items.length + 1),
          IsServc: "Y",
          PrdDesc: charge.chargingFor || "Charges",
          HsnCd: getSacCode(charge.chargingFor),
          Qty: 1,
          Unit: "OTH",
          UnitPrice: totalBeforeTax,

          TotAmt: totalBeforeTax,
          AssAmt: totalBeforeTax,
          GstRt: taxRate,
          SgstAmt: sgst,
          CgstAmt: cgst,
          IgstAmt: igst,
          TotItemVal: totalAfterTax,
        });
      } else {
        additionalChargeTotals.othChrg = round2(
          additionalChargeTotals.othChrg + (total || price)
        );
      }
    });

    TotInvVal += additionalChargeTotals.othChrg;

    let tcsPercent = 0;
    let tcsApply = 'beforeTax';
    if (document?.tcsData) {
      const parsedTcs = isValidJSON(document.tcsData);
      if (parsedTcs) {
        const keys = Object.keys(parsedTcs).filter(k => k !== 'tcsApply');
        if (keys.length > 0 && keys[0].trim().toLowerCase() === 'tcs') {
          tcsPercent = parseFloat(parsedTcs[keys[0]]) || 0;
        }
        if (parsedTcs.tcsApply) {
          tcsApply = parsedTcs.tcsApply;
        }
      }
    }

    const TcsVal = round2(
      tcsPercent > 0
        ? (tcsApply === "afterTax"
          ? TotInvVal
          : (AssVal + additionalChargeTotals.othChrg)) * (tcsPercent / 100)
        : 0
    );

    additionalChargeTotals.othChrg = round2(additionalChargeTotals.othChrg + TcsVal);
    TotInvVal = round2(TotInvVal + TcsVal);

    const RndOff = document?.isRounded ? round2(Math.round(TotInvVal) - TotInvVal) : 0;
    if (document?.isRounded) {
      TotInvVal = Math.round(TotInvVal);
    }

    const eInvoice = {
      Version: "1.1",

      TranDtls: {
        TaxSch: "GST",
        SupTyp: "B2B",
      },

      DocDtls: {
        Typ: documentType,
        No: document?.documentNumber,
        Dt: getTodayDateInIST(),
      },

      SellerDtls: {
        Gstin: gst,
        LglNm: document?.supplierName,
        TrdNm: document?.supplierName,
        Addr1:
          supplierAddress?.addressLineOne?.slice?.(
            0,
            100
          ) || "Test",
        Addr2: supplierAddress?.city || " ",
        Loc: supplierAddress?.state || " ",
        Pin: String(pin || ""),
        Stcd: gst?.slice(0, 2),
      },

      BuyerDtls: {
        Gstin: document?.buyerGSTNumber,
        LglNm: document?.buyerName,
        TrdNm: document?.buyerName,
        Pos:
          gstStateCodes?.[
          document?.supplyState?.toLowerCase?.()
          ] || "23",
        Addr1:
          buyerAddress?.addressLineOne?.slice?.(
            0,
            100
          ) || "Test",
        Addr2: buyerAddress?.city || " ",
        Loc: buyerAddress?.state || " ",
        Pin: String(
          buyerAddress?.pincode?.trim?.() || ""
        ),
        Stcd:
          document?.buyerGSTNumber?.slice(0, 2),
      },

      ...(shouldIncludeShipDtls && {
        ShipDtls: {
          ...(buyerDeliveryAddress?.gstNumber?.trim?.() &&
          buyerDeliveryAddress.gstNumber.trim().toUpperCase() !==
            document?.buyerGSTNumber?.trim?.()?.toUpperCase?.()
            ? { Gstin: buyerDeliveryAddress.gstNumber.trim() }
            : {}),
          LglNm: buyerDeliveryAddress?.companyName || document?.buyerName,
          TrdNm: buyerDeliveryAddress?.companyName || document?.buyerName,
          Addr1:
            buyerDeliveryAddress?.addressLineOne?.slice?.(0, 100) || "Test",
          Addr2: buyerDeliveryAddress?.city || " ",
          Loc: buyerDeliveryAddress?.state || " ",
          Pin: String(buyerDeliveryAddress?.pincode?.trim?.() || ""),
          Stcd:
            buyerDeliveryAddress?.gstNumber?.trim?.()?.slice?.(0, 2) ||
            gstStateCodes?.[buyerDeliveryAddress?.state?.toLowerCase?.()] ||
            document?.buyerGSTNumber?.slice(0, 2),
        },
      }),

      ...(isCreditNote && {
        PrecDocDtls: [
          {
            InvNo: document?.invoiceNumber,
          },
        ],
      }),

      ItemList: items.map((item) => ({
        ...item,
        UnitPrice: round2(item.UnitPrice),
        TotAmt: round2(item.TotAmt),
        AssAmt: round2(item.AssAmt),
        IgstAmt: round2(item.IgstAmt),
        CgstAmt: round2(item.CgstAmt),
        SgstAmt: round2(item.SgstAmt),
        TotItemVal: round2(item.TotItemVal),
      })),

      ValDtls: {
        AssVal: round2(AssVal),
        CgstVal: round2(CgstVal),
        SgstVal: round2(SgstVal),
        IgstVal: round2(IgstVal),
        OthChrg: round2(additionalChargeTotals.othChrg),
        RndOff: round2(RndOff),
        TotInvVal: round2(TotInvVal),
      },
    };

    const response = await axios.post(
      "https://api.perione.in/einvoice/type/GENERATE/version/V1_03",
      eInvoice,
      {
        params: {
          email: process.env.EMAIL,
        },
        headers: {
          "Content-Type": "application/json",
          client_id: process.env.CLIENT_ID,
          client_secret: process.env.CLIENT_SECRET,
          gstin: gst,
          username: userName,
          password: password,
          "auth-token": authToken,
          ip_address: "192.68.45.37",
        },
      }
    );


    const irnNumber =
      response?.data?.data?.Irn || null;

    const qrCode =
      response?.data?.data?.SignedQRCode ||
      null;

    const ackNumber =
      response?.data?.data?.AckNo || null;

    const ackDate =
      response?.data?.data?.AckDt || null;

    if (!irnNumber) {
      return res.status(400).send({
        message:
          "E-Invoice generation failed.",

        errors:
          response?.data?.data ||
          response?.data,
      });
    }

    const existingDocument =
      await models.Documents.findOne({
        where: {
          companyId: document.companyId,

          documentNumber:
            document.documentNumber,
        },
      });

    if (existingDocument) {
      await existingDocument.update({
        irnNumber,
        qrCode,
        irnDate: new Date(),
        ackNumber,
        ackDate,
      });
    }

    return res.status(200).json({
      message:
        isCreditNote
          ? "Credit Note E-Invoice Created Successfully."
          : "E-Invoice Created Successfully.",
    });
  } catch (error) {
    console.error(
      "E-Invoice Error:",
      error.response?.data || error.message,
      error
    );

    return res.status(500).json({
      message: "Internal Server Error",

      error:
        error.response?.data ||
        error.message,
    });
  }
}

async function createEwayBillFromEInvoice(req, res) {
  try {
    const {
      irn,
      distance,
      transMode,
      transId,
      transName,
      transDocDt,
      transDocNo,
      vehNo,
      vehType,
      userName,
      password,
      gst,
      documentNumber,
      companyId,
    } = req.body;

    // =========================
    // AUTH TOKEN GENERATION
    // =========================
    const authResponse = await axios.get(
      "https://api.perione.in/einvoice/authenticate",
      {
        params: {
          email: process.env.EMAIL,
        },
        headers: {
          client_id: process.env.CLIENT_ID,
          client_secret: process.env.CLIENT_SECRET,
          gstin: gst,
          username: userName,
          password: password,
          ip_address: "192.68.45.37",
        },
      }
    );

    const authToken = authResponse?.data?.data?.AuthToken;

    if (!authToken) {
      return res.status(400).json({
        message: "Failed to generate Auth Token",
        errors: authResponse?.data?.data || authResponse?.data,
      });
    }

    // =========================
    // EWAY BILL PAYLOAD
    // =========================
    const eWayBillPayload = {
      Irn: irn,
      Distance: distance || 0,
      TransMode: String(transMode || "1"),
      ...(transId && { TransId: transId }),
      TransName: transName,
      TransDocDt: transDocDt,
      ...(transDocNo && { TransDocNo: transDocNo }),
      ...(String(transMode) == "1" && {
        VehNo: vehNo,
        VehType: vehType || "R",
      }),
    };

    // =========================
    // GENERATE EWAY BILL
    // =========================
    const response = await axios.post(
      "https://api.perione.in/einvoice/type/GENERATE_EWAYBILL/version/V1_03",
      eWayBillPayload,
      {
        params: {
          email: process.env.EMAIL,
          timeout: 60000,
        },
        headers: {
          "Content-Type": "application/json",
          client_id: process.env.CLIENT_ID,
          client_secret: process.env.CLIENT_SECRET,
          gstin: gst,
          username: userName,
          password: password,
          "auth-token": authToken,
          ip_address: "192.68.45.37",
        },
      }
    );

    const ewayData = response?.data?.data;

    const ewbNo = ewayData?.EwbNo || null;
    const ewbDt = ewayData?.EwbDt || null;
    const ewbValidTill = ewayData?.EwbValidTill || null;

    if (!ewbNo) {
      return res.status(400).json({
        message: "E-Way Bill generation failed.",
        errors: response?.data?.data || response?.data,
      });
    }

    // =========================
    // UPDATE DOCUMENT
    // =========================
    const existingDocument = await models.Documents.findOne({
      where: {
        companyId,
        documentNumber,
      },
    });

    if (existingDocument) {
      await existingDocument.update({
        ewayBillNumber: ewbNo,
        ewayBillDate: ewbDt,
        ewayBillValidTill: ewbValidTill,
        ewayBillCreated: true
      });
    }

    return res.status(200).json({
      message: "E-Way Bill Generated Successfully.",
      data: ewayData,
    });
  } catch (error) {
    console.error(
      "E-Way Bill Error:",
      error.response?.data || error.message
    );

    return res.status(500).json({
      message: "Internal Server Error",
      error: error.response?.data || error.message,
    });
  }
}

const createEWayBill = async (req, res) => {
  let { document, formData, gst } = req.body;
  try {

    gst = document?.supplierGSTNumber

    const uoms = await models.UOM.findAll({
      where: {
        [Op.or]: [
          { companyId: document.companyId, status: 1 },
          { companyId: null, status: 0 }
        ]
      }
    });
    const uomMap = uoms.reduce((acc, curr) => {
      acc[curr.name] = curr.code;
      return acc;
    }, {});

    const round2 = (num) => {
      return Number(parseFloat(num || 0).toFixed(2));
    };

    const toNumber = (val) => {
      const num = Number(val);
      return isNaN(num) ? 0 : num;
    };

    const getSacCode = (chargingFor) => {
      const name = (chargingFor || "").toLowerCase();
      if (
        name.includes("ship") ||
        name.includes("freight") ||
        name.includes("delivery") ||
        name.includes("transport") ||
        name.includes("courier") ||
        name.includes("postage")
      ) {
        return "996511";
      }
      if (name.includes("pack")) {
        return "998540";
      }
      return "999799";
    };

    const supplierAddress =
      typeof document?.supplierBillingAddress === "object"
        ? document?.supplierBillingAddress
        : isValidJSON(document?.supplierBillingAddress) || {};

    const buyerAddress =
      typeof document?.buyerDeliveryAddress === "object"
        ? document?.buyerDeliveryAddress
        : isValidJSON(document?.buyerDeliveryAddress) || {};

    const isIgst =
      document?.supplyState?.toLowerCase?.() !==
      supplierAddress?.state?.toLowerCase?.();

    const additionalCharges = Array.isArray(document?.additionalCharges)
      ? document.additionalCharges
      : [];

    // Compute totals from items
    let AssVal = 0,
      CgstVal = 0,
      SgstVal = 0,
      IgstVal = 0,
      TotInvVal = 0;

    const items = (document?.items || []).map((item, index) => {
      const qty = Number(item?.quantity || 1);
      const originalPrice = Number(item?.price || 0);
      const discountPercent = Number(item?.discountOne || 0);
      const safeDiscount = isNaN(discountPercent) ? 0 : discountPercent;

      const discountedPrice = originalPrice * (1 - safeDiscount / 100);
      const taxRate = Number(item?.tax || 0);
      const isInclusive = item?.taxType === "Inclusive";

      let totalBeforeTax = 0;
      let totalTax = 0;
      let totalAfterTax = 0;

      if (isInclusive) {
        // final amount already includes tax
        totalAfterTax = qty * discountedPrice;
        totalBeforeTax = totalAfterTax / (1 + taxRate / 100);
        totalTax = totalAfterTax - totalBeforeTax;
      } else {
        totalBeforeTax = qty * discountedPrice;
        totalTax = (totalBeforeTax * taxRate) / 100;
        totalAfterTax = totalBeforeTax + totalTax;
      }

      totalBeforeTax = round2(totalBeforeTax);
      totalTax = round2(totalTax);
      totalAfterTax = round2(totalAfterTax);

      const cgst = isIgst ? 0 : round2(totalTax / 2);
      const sgst = isIgst ? 0 : round2(totalTax / 2);
      const igst = isIgst ? totalTax : 0;

      AssVal += totalBeforeTax;
      CgstVal += cgst;
      SgstVal += sgst;
      IgstVal += igst;
      TotInvVal += totalAfterTax;

      return {
        productName: item?.itemName || item?.ServiceName || "Item",
        hsnCode: Number(item?.HSN || item?.hsn || item?.hsnCode) || 0,
        quantity: qty,
        qtyUnit: uomMap[item?.UOM] || item?.UOM || "OTH",
        taxableAmount: totalBeforeTax,
        sgstRate: isIgst ? 0 : round2(taxRate / 2),
        cgstRate: isIgst ? 0 : round2(taxRate / 2),
        igstRate: isIgst ? round2(taxRate) : 0,
      };
    });

    const additionalChargeTotals = {
      othChrg: 0,
    };

    additionalCharges?.filter((charge) => charge?.chargingFor)?.forEach((charge) => {
      const taxRate = toNumber(charge?.tax);
      const price = toNumber(charge?.price);
      const total = toNumber(charge?.total);

      if (taxRate > 0) {
        const totalBeforeTax = round2(price);
        const totalTax = round2((totalBeforeTax * taxRate) / 100);
        const totalAfterTax = round2(totalBeforeTax + totalTax);

        const cgst = isIgst ? 0 : round2(totalTax / 2);
        const sgst = isIgst ? 0 : round2(totalTax / 2);
        const igst = isIgst ? totalTax : 0;

        AssVal += totalBeforeTax;
        CgstVal += cgst;
        SgstVal += sgst;
        IgstVal += igst;
        TotInvVal += totalAfterTax;

        items.push({
          productName: charge.chargingFor || "Charges",
          hsnCode: Number(getSacCode(charge.chargingFor)),
          quantity: 1,
          qtyUnit: "OTH",
          taxableAmount: totalBeforeTax,
          sgstRate: isIgst ? 0 : round2(taxRate / 2),
          cgstRate: isIgst ? 0 : round2(taxRate / 2),
          igstRate: isIgst ? round2(taxRate) : 0,
        });
      } else {
        additionalChargeTotals.othChrg = round2(
          additionalChargeTotals.othChrg + (total || price)
        );
      }
    });

    TotInvVal += additionalChargeTotals.othChrg;

    let tcsPercent = 0;
    let tcsApply = "beforeTax";
    if (document?.tcsData) {
      const parsedTcs = isValidJSON(document.tcsData);
      if (parsedTcs) {
        const keys = Object.keys(parsedTcs).filter((k) => k !== "tcsApply");
        if (keys.length > 0 && keys[0].trim().toLowerCase() === "tcs") {
          tcsPercent = parseFloat(parsedTcs[keys[0]]) || 0;
        }
        if (parsedTcs.tcsApply) {
          tcsApply = parsedTcs.tcsApply;
        }
      }
    }

    const TcsVal = round2(
      tcsPercent > 0
        ? (tcsApply === "afterTax"
          ? TotInvVal
          : AssVal + additionalChargeTotals.othChrg) *
          (tcsPercent / 100)
        : 0
    );

    additionalChargeTotals.othChrg = round2(additionalChargeTotals.othChrg + TcsVal);
    TotInvVal = round2(TotInvVal + TcsVal);

    if (document?.isRounded) {
      TotInvVal = Math.round(TotInvVal);
    }

    const fromStateCode =
      Number(gstStateCodes[supplierAddress?.state?.toLowerCase?.()]) ||
      Number(gst?.slice(0, 2)) ||
      null;

    const toStateCode =
      Number(gstStateCodes[buyerAddress?.state?.toLowerCase?.()]) ||
      Number(document?.buyerGSTNumber?.slice(0, 2)) ||
      null;

    const eWayBillPayload = {
      supplyType: formData?.supplyType || "O",
      subSupplyType: formData?.subSupplyType || "1",
      ...(formData?.subSupplyDesc && { subSupplyDesc: formData.subSupplyDesc }),
      docType: formData?.docType || (document?.documentType?.toLowerCase()?.includes("challan") ? "CHL" : "CHL"),
      docNo: document.documentNumber,
      docDate: getTodayDateInIST(),
      fromGstin: gst,
      fromTrdName: document?.supplierName || " ",
      fromAddr1: supplierAddress?.addressLineOne || " ",
      ...(supplierAddress?.addressLineTwo && { fromAddr2: supplierAddress.addressLineTwo }),
      fromPlace: supplierAddress?.city || supplierAddress?.state || " ",
      actFromStateCode: fromStateCode,
      fromPincode: Number(supplierAddress?.pincode),
      fromStateCode: fromStateCode,
      toGstin: document?.buyerGSTNumber || "URP",
      toTrdName: document?.buyerName || " ",
      toAddr1: buyerAddress?.addressLineOne || " ",
      ...(buyerAddress?.addressLineTwo && { toAddr2: buyerAddress.addressLineTwo }),
      toPlace: buyerAddress?.city || buyerAddress?.state || " ",
      toPincode: Number(buyerAddress?.pincode),
      actToStateCode: toStateCode,
      toStateCode: toStateCode,
      transactionType: Number(formData?.transactionType) || 1,
      ...(formData?.dispatchFromGSTIN && { dispatchFromGSTIN: formData.dispatchFromGSTIN }),
      ...(formData?.dispatchFromTradeName && { dispatchFromTradeName: formData.dispatchFromTradeName }),
      ...(formData?.shipToGSTIN && { shipToGSTIN: formData.shipToGSTIN }),
      ...(formData?.shipToTradeName && { shipToTradeName: formData.shipToTradeName }),
      totalValue: round2(AssVal),
      cgstValue: round2(CgstVal),
      sgstValue: round2(SgstVal),
      igstValue: round2(IgstVal),
      totInvValue: round2(TotInvVal),
      ...(additionalChargeTotals.othChrg > 0 && { otherValue: round2(additionalChargeTotals.othChrg) }),
      transMode: String(formData?.transportMode || "1"),
      transDistance: Number(formData?.distance || formData?.transDistance || 0),
      ...(formData?.transporterId && { transporterId: formData.transporterId }),
      ...(formData?.transporterName && { transporterName: formData.transporterName }),
      ...(formData?.transportDocNo && { transDocNo: formData.transportDocNo }),
      ...(formData?.transporterDocDate && { transDocDate: formData.transporterDocDate }),
      ...(formData?.vehicleNo && {
        vehicleNo: formData.vehicleNo,
        vehicleType: formData?.vehicleType || "R",
      }),
      itemList: items,
    };

    const headers = {
      "Content-Type": "application/json",
      client_id: process.env.EWAYBILL_CLIENT_ID,
      client_secret: process.env.EWAYBILL_CLIENT_SECRET,
      gstin: gst,
      ip_address: "192.68.45.37",
    };


    const response = await axios.post(
      "https://api.perione.in/ewaybillapi/v1.03/ewayapi/genewaybill",
      eWayBillPayload,
      {
        headers,
        params: {
          email: process.env.EMAIL,
        },
      }
    );

    if (response?.data?.status_cd === "0" || response?.data?.status === 0) {
      return res.status(400).json({
        message: "E-Way Bill generation failed.",
        errors: response?.data?.error || response?.data?.data || response?.data?.error_codes || response?.data,
      });
    }

    const ewayData = response?.data?.data || response?.data;
    const ewbNo = ewayData?.ewbNo || ewayData?.EwbNo || ewayData?.ewayBillNo || null;
    const ewbDt = ewayData?.ewbDate || ewayData?.EwbDt || ewayData?.ewayBillDate || null;
    const ewbValidTill = ewayData?.validUpto || ewayData?.EwbValidTill || ewayData?.validUptoDate || null;

    if (!ewbNo) {
      return res.status(400).json({
        message: "E-Way Bill generation failed.",
        errors: response?.data?.data || response?.data,
      });
    }

    const existingDocument = await models.Documents.findOne({
      where: {
        companyId: document.companyId,
        documentNumber: document.documentNumber,
      },
    });

    if (existingDocument) {
      await existingDocument.update({
        ewayBillNumber: ewbNo,
        ewayBillDate: ewbDt,
        ewayBillValidTill: ewbValidTill,
        ewayBillCreated: true,
      });
    }

    return res.status(200).json({
      message: "E-Way Bill Created Successfully.",
      data: ewayData,
    });

  } catch (error) {
    console.error(
      "E-Way Bill Error:",
      error.response?.data || error.message
    );
    return res.status(500).json({
      message: "Internal Server Error",
      error: error.response?.data || error.message,
    });
  }
}

async function emailDocument(req, res) {
  const directory = path.join(__dirname, '..', 'uploads', req.file.filename);
  try {
    const { fileName, to, subject, htmlContent, companyId, userId, cc, bcc } = req.body;

    const emailCredential = await models.EMailCredential.findOne({
      where: {
        userId: Number(userId)
      }
    });

    const user = emailCredential?.email || process.env.SMTP_USER;
    const pass = emailCredential?.password || process.env.SMTP_PASS;
    const from = emailCredential?.email || process.env.SMTP_USER;

    const transporter = nodemailer.createTransport({
      host: emailCredential?.host || process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: true,
      auth: {
        user: user,
        pass: pass
      },
      name: user.includes("@") ? user.split("@")[1] : undefined,
      tls: {
        rejectUnauthorized: false
      }
    });

    const formattedHtml = htmlContent
      .split("\n\n")
      .map(p => `<p>${p.replace(/\n/g, "<br />")}<br/>
    <div style="display: flex; align-items: center; margin: 10px 0;">
      <a href="https://easemargin.com" target="_blank" style="text-decoration:none; color: inherit; display:flex; align-items:center;">
        Powered By 
        <img src="https://teststaging.easemargin.com/uploads/1750521347467-ease%20logo.png" 
             style="width:90px; height:16px; object-fit:contain; margin-left:5px;" />
      </a>
    </div>
  </p>`)
      .join("");



    await transporter.sendMail({
      from: from,
      to,
      ...(cc && cc.length ? { cc } : {}),
      ...(bcc && bcc.length ? { bcc } : {}),
      subject: subject || "Sharing Document",
      html: formattedHtml,
      attachments: [
        {
          filename: fileName || "document.pdf",
          path: req.file.path,
          contentType: "application/pdf"
        }
      ]
    });

    fs.unlink(directory, (err) => {
    });

    res.json({ message: "Document Emailed Successfully." });
  } catch (err) {
    fs.unlink(directory, (err) => {
    });
    console.error("responseCode", err);
    res.status(500).json({
      error: err.responseCode == 535 ? "Invalid App Credential." : "Something Went Wrong."
    });
  }
}

async function cancelEInvoice(req, res) {
  const { document, userName, password, gst, irnNumber } = req.body;
  try {
    const authResponse = await axios.get(
      "https://api.perione.in/einvoice/authenticate",
      {
        params: { email: process.env.EMAIL },
        headers: {
          "Content-Type": "application/json",
          "client_id": process.env.CLIENT_ID,
          "client_secret": process.env.CLIENT_SECRET,
          "gstin": gst,
          "username": userName,
          "password": password,
          "ip_address": "192.68.45.37",
        },
      }
    );

    const authToken = authResponse?.data?.data?.AuthToken;
    if (!authToken) {
      return res.status(400).json({
        message: "Failed to generate Auth Token",
        errors: authResponse?.data?.data || authResponse?.data
      });
    }
    const response = await axios.post(
      "https://api.perione.in/einvoice/type/CANCEL/version/V1_03",
      {
        Irn: irnNumber,
        CnlRsn: "1",
        CnlRem: "Wrong entry"
      },
      {
        params: { email: process.env.EMAIL },
        headers: {
          "client_id": process.env.CLIENT_ID,
          "client_secret": process.env.CLIENT_SECRET,
          "gstin": gst,
          "username": userName,
          "password": password,
          "auth-token": authToken,
          "ip_address": "192.68.45.37",
        },
      }
    );

    if (!response?.data) {
      return res.status(400).json({
        message: "Cancel API failed",
        errors: cancelData
      });
    }

    const existingDocument = await models.Documents.findOne({
      where: {
        companyId: document.companyId,
        documentNumber: document.documentNumber,
      },
    });

    if (existingDocument) {
      await existingDocument.update({ irnNumber: null, qrCode: null, ackNumber: null, ackDate: null });
    }

    res.status(200).json({
      message: "E-Invoice Cancelled Successfully.",
      data: response?.data
    });
  } catch (error) {
    console.error(error.response?.data || error.message);
    res.status(500).json({
      message: "Internal Server Error",
      error: error.response?.data || error.message,
    });
  }
}

async function cancelEWayBill(req, res) {
  const { document, userName, password, gst } = req.body;
  try {
    const authResponse = await axios.get(
      "https://api.perione.in/ewaybillapi/v1.03/authenticate",
      {
        params: {
          email: process.env.EMAIL, "username": userName,
          "password": password,
        },
        headers: {
          "Content-Type": "application/json",
          "client_id": process.env.EWAYBILL_CLIENT_ID,
          "client_secret": process.env.EWAYBILL_CLIENT_SECRET,
          "gstin": gst,

          "ip_address": "192.68.45.37",
        },
      }
    );

    const response = await axios.post(
      "https://api.perione.in/ewaybillapi/v1.03/ewayapi/canewb",
      {
        ewbNo: Number(document?.ewayBillNumber),
        cancelRsnCode: 2,
        cancelRmrk: "Wrong entry"
      },
      {
        params: { email: process.env.EMAIL },
        headers: {
          "client_id": process.env.EWAYBILL_CLIENT_ID,
          "client_secret": process.env.EWAYBILL_CLIENT_SECRET,
          "gstin": gst,
          "username": userName,
          "password": password,
          "ip_address": "192.68.45.37",
        },
      }
    );

    if (!response?.data) {
      return res.status(400).json({
        message: "Cancel E-Way Bill API failed",
        errors: response?.data
      });
    }

    const existingDocument = await models.Documents.findOne({
      where: {
        companyId: document.companyId,
        documentNumber: document.documentNumber,
      },
    });

    const cancelDate = response?.data?.data?.CancelDate || response?.data?.data?.cancelDate || new Date();

    if (existingDocument) {
      await existingDocument.update({
        ewayBillNumber: null,
        ewayBillDate: null,
        ewayBillValidTill: null,
        ewayBillCreated: false,
      });
    }

    res.status(200).json({
      message: "E-Way Bill Cancelled Successfully.",
      data: response?.data
    });
  } catch (error) {
    console.error(error.response?.data || error.message);
    res.status(500).json({
      message: "Internal Server Error",
      error: error.response?.data || error.message,
    });
  }
}

async function getChallanDocumentItems(req, res) {
  try {
    const { challan_number } = req.body;
    if (!challan_number) {
      return res.status(404).json({ message: 'Challan number not found.' });
    }

    const purchaseOrders = await models.Documents.findAll({
      where:
      {
        challan_number,
        companyId: Number(req.body.companyId),
        documentType: "Service Grn",
        status: {
          [Op.ne]: 2
        }
      },
      attributes: ['documentNumber']
    });

    if (!purchaseOrders.length) {
      return res.status(200).json({ receivedByItem: {} });
    }

    const documentNumbers = purchaseOrders.map(doc => doc.documentNumber);

    const documentItems = await models.DocumentItems.findAll({
      where: {
        documentNumber: { [Op.in]: documentNumbers },
        companyId: req.body.companyId
      },
      attributes: ['itemId', 'uniqueId', 'receivedToday']
    });

    const receivedByItem = documentItems.reduce((acc, item) => {
      acc[item?.uniqueId || item.itemId] = (acc[item?.uniqueId || item.itemId] || 0) + item.receivedToday;
      return acc;
    }, {});

    res.status(200).json({ receivedByItem });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Something went wrong.' });
  }
}


async function saveRfqQuotation(req, res) {
  try {
    const {
      documentId,
      documentNumber,
      companyId,
      companyName,
      rfqDetails,
      quotationData,
    } = req.body;

    if (!companyId || (!documentId && !documentNumber)) {
      return res.status(400).json({ message: 'documentId or documentNumber, and companyId are required.' });
    }

    const whereClause = { companyId };
    if (documentId) {
      whereClause.id = documentId;
    } else if (documentNumber) {
      whereClause.documentNumber = documentNumber;
    }

    const doc = await models.Documents.findOne({ where: whereClause });

    if (!doc) {
      return res.status(404).json({ message: 'Document not found.' });
    }

    let existingRfqDetails = doc.rfqDetails;
    if (typeof existingRfqDetails === 'string') {
      try {
        existingRfqDetails = JSON.parse(existingRfqDetails);
      } catch (e) {
        existingRfqDetails = {};
      }
    } else if (!existingRfqDetails || typeof existingRfqDetails !== 'object') {
      existingRfqDetails = {};
    }

    let mergedRfqDetails;
    if (rfqDetails && typeof rfqDetails === 'object') {
      mergedRfqDetails = {
        ...existingRfqDetails,
        ...rfqDetails,
      };
    } else if (companyName && quotationData) {
      mergedRfqDetails = {
        ...existingRfqDetails,
        [companyName]: quotationData,
      };
    } else {
      mergedRfqDetails = existingRfqDetails;
    }

    await doc.update({ rfqDetails: mergedRfqDetails });

    return res.status(200).json({
      message: 'Quotation details saved successfully.',
      rfqDetails: mergedRfqDetails,
    });
  } catch (error) {
    console.error('Error in saveRfqQuotation:', error);
    return res.status(500).json({ message: 'Something went wrong while saving quotation.', error: error.message });
  }
}


async function updateSyncToTally(req, res) {
  try {
    const { documentNumber, companyId, id, documentId, syncToTally = true } = req.body;

    let whereClause = {};
    if (documentNumber && companyId) {
      whereClause = { documentNumber, companyId };
    } else if (documentNumber) {
      whereClause = { documentNumber };
    } else if ((id || documentId) && companyId) {
      whereClause = { id: id || documentId, companyId };
    } else if (id || documentId) {
      whereClause = { id: id || documentId };
    } else {
      return res.status(400).json({ message: 'documentNumber and companyId are required.' });
    }

    const document = await models.Documents.findOne({ where: whereClause });
    if (!document) {
      return res.status(404).json({ message: 'Document not found.' });
    }

    await document.update({ syncToTally: Boolean(syncToTally) });

    return res.status(200).json({
      message: 'Document syncToTally status updated successfully.',
      data: {
        id: document.id,
        documentNumber: document.documentNumber,
        companyId: document.companyId,
        syncToTally: document.syncToTally,
      },
    });
  } catch (error) {
    console.error('Error in updateSyncToTally:', error);
    return res.status(500).json({
      message: 'Something went wrong while updating syncToTally.',
      error: error.message,
    });
  }
}

module.exports = {
  updateSyncToTally,
  saveRfqQuotation,
  getDocuments,
  getDocumentById,
  createDocument,
  discardDocument,
  deleteDocument,
  getPreviewDocuments,
  getDocumentItems,
  shortCloseTransaction,
  getSalesDocumentItems,
  editDocument,
  getServiceChallanItems,
  approveDocument,
  createEInvoice,
  createEWayBill,
  fetchCurrentDoc,
  emailDocument,
  cancelEInvoice,
  getChallanDocumentItems,
  createEwayBillFromEInvoice,
  cancelEWayBill
};
