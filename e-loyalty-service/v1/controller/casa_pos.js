
const { SuccessResponse, InternalErrorResponse, ErrorResponse } = require("../common/response");
const CASA_POS = require("../model/casa_pos");
const pos_username = process.env.POS_USERNAME
const pos_password = process.env.POS_PASSWORD
const authenToken = btoa(pos_username+':'+pos_password);
const XLSX = require("xlsx");
const { am_to_pm_deal, promotion_12_cup_1000, void_promotion_12_cup_1000, redeem_10_coupon } = require("../service/promotions");
const { check_current_time_effective_period } = require("../service/coupon");
const PROFILE = require("../model/profile");

module.exports.create = async (req, res) => {
  try {
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)
    console.log('create');

    console.log('req', req.body.items);
    if (!req.headers.authorization) {
      return res.send(new ErrorResponse(401, false, 'UNAUTHORIZED'))
    }
    const authorization = req.headers.authorization.substr(6);

    if (authenToken !== authorization) {
      return res.send(new ErrorResponse(401, false, 'UNAUTHORIZED'))
    }

    const { items } = req.body

    if (items.length === 0) return res.send(new SuccessResponse(true, 'success', null))

    let check_period = check_current_time_effective_period('06:00','11:59')

    for (const item of items) {
      
      if (item.JPointMember === '') continue 

      if (item.TotalQty === 1) {
        try {
          await CASA_POS.create({
            TRANSACTION_ID : `${item.ShopCode}-${item.ReceiptNumber}-${item.ProductCode}`,
            SHOP_CODE : item.ShopCode,
            SHOP_NAME : item.ShopName,
            SALE_DATE : item.SaleDate,
            RECEIPT_NUMBER : item.ReceiptNumber,
            PRODUCT_GROUP_CODE : item.ProductGroupCode,
            PRODUCT_GROUP_NAME : item.ProductGroupName,
            PRODUCT_DEPT_CODE : item.ProductDeptCode,
            PRODUCT_DEPT_NAME : item.ProductDeptName,
            PRODUCT_CODE : item.ProductCode,
            PRODUCT_NAME : item.ProductName,
            PRICE_PER_UNIT : item.PricePerUnit,
            TOTAL_QTY : item.TotalQty,
            TOTAL_SALE : item.TotalSale,
            TOTAL_DISCOUNT : item.TotalDiscount,
            TOTAL_SALENET : item.TotalSaleNet,
            TOTAL_VAT : item.TotalVAT,
            TOTAL_SALE_NET_EX_VAT : item.TotalSaleNetExVat,
            JPOINT_MEMBER : item.JPointMember,
            REF1 : item.Ref1
          })

          if (check_period && item.ProductDeptCode === 'CBEV18') {
            console.log('true');
              
            let member = await PROFILE.findOne({ 
              where: {
                MOBILE_NO : item.JPointMember
              }
            })
  
            if (member) {
              await am_to_pm_deal(member)
            }
          }
        } catch (error) {
          console.log('error create 1',error);
          continue
        }
      } else {
        for (let index = 1; index <= item.TotalQty; index++) {
          console.log('index',index);
          try {
            await CASA_POS.create({
              TRANSACTION_ID : `${item.ShopCode}-${item.ReceiptNumber}-${item.ProductCode}-${index}`,
              SHOP_CODE : item.ShopCode,
              SHOP_NAME : item.ShopName,
              SALE_DATE : item.SaleDate,
              RECEIPT_NUMBER : item.ReceiptNumber,
              PRODUCT_GROUP_CODE : item.ProductGroupCode,
              PRODUCT_GROUP_NAME : item.ProductGroupName,
              PRODUCT_DEPT_CODE : item.ProductDeptCode,
              PRODUCT_DEPT_NAME : item.ProductDeptName,
              PRODUCT_CODE : item.ProductCode,
              PRODUCT_NAME : item.ProductName,
              PRICE_PER_UNIT : item.PricePerUnit,
              TOTAL_QTY : 1,
              TOTAL_SALE : item.TotalSale,
              TOTAL_DISCOUNT : item.TotalDiscount,
              TOTAL_SALENET : item.TotalSaleNet,
              TOTAL_VAT : item.TotalVAT,
              TOTAL_SALE_NET_EX_VAT : item.TotalSaleNetExVat,
              JPOINT_MEMBER : item.JPointMember,
              REF1 : item.Ref1
            })

            if (check_period && item.ProductDeptCode === 'CBEV18') {
              console.log('true');
                
              let member = await PROFILE.findOne({ 
                where: {
                  MOBILE_NO : item.JPointMember
                }
              })
    
              if (member) {
                await am_to_pm_deal(member)
              }
            }
          } catch (error) {
            console.log('error create many',error);
            continue
          }
        }
      }

    }

    return res.send(new SuccessResponse(true, 'success', null));
  } catch (error) {
    console.log(error);
    
    return res.send(new InternalErrorResponse(false, error));
  }
}


module.exports.import_file = async (req, res) => {
  
  try {
    console.log(req.files);
    let items = [];
    // const file_buffer = Buffer.from(req.files[0]);
    // console.log('file_buffer',file_buffer);
    
    const workbook = XLSX.read(req.files[0].buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const datas = XLSX.utils.sheet_to_json(sheet);

    console.log(datas);

    let member_exist = []

    for (const item of datas) {
      if (item.TotalQty === 1) {
        let object = {}
        object.TRANSACTION_ID = `${item.ReceiptNumber}`,
        object.SHOP_CODE = item.ShopCode,
        object.SHOP_NAME = item.ShopName,
        object.SALE_DATE = item.SaleDate,
        object.RECEIPT_NUMBER = item.ReceiptNumber,
        object.PRODUCT_GROUP_CODE = item.ProductGroupCode,
        object.PRODUCT_GROUP_NAME = item.ProductGroupName,
        object.PRODUCT_DEPT_CODE = item.ProductDeptCode,
        object.PRODUCT_DEPT_NAME = item.ProductDeptName,
        object.PRODUCT_CODE = item.ProductCode,
        object.PRODUCT_NAME = item.ProductName,
        object.PRICE_PER_UNIT = item.PricePerUnit,
        object.TOTAL_QTY = 1,
        object.TOTAL_SALE = item.TotalSale,
        object.TOTAL_DISCOUNT = item.TotalDiscount,
        object.TOTAL_SALENET = item.TotalSaleNet,
        object.TOTAL_VAT = item.TotalVAT,
        object.TOTAL_SALE_NET_EX_VAT = item.TotalSaleNetExVat,
        object.JPOINT_MEMBER = item.JPointMember,
        object.REF1 = item.Ref1
        items.push(object)
      } else {
        for (let index = 1; index <= item.TotalQty; index++) {
          let object = {}
          object.TRANSACTION_ID = `${item.ReceiptNumber}-${index}`,
          object.SHOP_CODE = item.ShopCode,
          object.SHOP_NAME = item.ShopName,
          object.SALE_DATE = item.SaleDate,
          object.RECEIPT_NUMBER = item.ReceiptNumber,
          object.PRODUCT_GROUP_CODE = item.ProductGroupCode,
          object.PRODUCT_GROUP_NAME = item.ProductGroupName,
          object.PRODUCT_DEPT_CODE = item.ProductDeptCode,
          object.PRODUCT_DEPT_NAME = item.ProductDeptName,
          object.PRODUCT_CODE = item.ProductCode,
          object.PRODUCT_NAME = item.ProductName,
          object.PRICE_PER_UNIT = item.PricePerUnit,
          object.TOTAL_QTY = 1,
          object.TOTAL_SALE = item.TotalSale,
          object.TOTAL_DISCOUNT = item.TotalDiscount,
          object.TOTAL_SALENET = item.TotalSaleNet,
          object.TOTAL_VAT = item.TotalVAT,
          object.TOTAL_SALE_NET_EX_VAT = item.TotalSaleNetExVat,
          object.JPOINT_MEMBER = item.JPointMember,
          object.REF1 = item.Ref1
          items.push(object)
        }
      }
    }

    console.log(items.length);
    

    await CASA_POS.bulkCreate(items)
    return res.send(new SuccessResponse(true, 'success', null));
  } catch (error) {
    console.log(error);
    
    return res.send(new InternalErrorResponse(false, error));
  }
}

module.exports.promotion = async (req, res) => {
  try {
    // if (!['JMT IT (Super Admin)', 'Management'].includes(req.role)) throw createError(403)
    console.log('promotion');

    console.log('req', req.body.items);
    if (!req.headers.authorization) {
      return res.send(new ErrorResponse(401, false, 'UNAUTHORIZED'))
    }
    const authorization = req.headers.authorization.substr(6);

    if (authenToken !== authorization) {
      return res.send(new ErrorResponse(401, false, 'UNAUTHORIZED'))
    }

    const { items } = req.body

    if (items.length === 0) return res.send(new SuccessResponse(true, 'success', null))

    for (const item of items) {
      
      try {
        if (item.JPointMember === '') continue 

        if (item.DocumentType !=='CN') {
          await CASA_POS.create({
            TRANSACTION_ID : `${item.ShopCode}-${item.ReceiptNumber}-${item.ProductDeptCode}`,
            SHOP_CODE : item.ShopCode,
            SHOP_NAME : item.ShopName,
            SALE_DATE : item.SaleDate,
            RECEIPT_NUMBER : item.ReceiptNumber,
            PRODUCT_GROUP_CODE : item.ProductGroupCode,
            PRODUCT_GROUP_NAME : item.ProductGroupName,
            PRODUCT_DEPT_CODE : item.ProductDeptCode,
            PRODUCT_DEPT_NAME : item.ProductDeptName,
            PRODUCT_CODE : item.ProductCode,
            PRODUCT_NAME : item.ProductName,
            PRICE_PER_UNIT : item.PricePerUnit,
            TOTAL_QTY : item.TotalQty,
            TOTAL_SALE : item.TotalSale,
            TOTAL_DISCOUNT : item.TotalDiscount,
            TOTAL_SALENET : item.TotalSaleNet,
            TOTAL_VAT : item.TotalVAT,
            TOTAL_SALE_NET_EX_VAT : item.TotalSaleNetExVat,
            JPOINT_MEMBER : item.JPointMember,
            REF1 : item.Ref1
          })
        }

        let member = await PROFILE.findOne({ 
          where: {
            MOBILE_NO : item.JPointMember
          }
        })

        if (member && item.DocumentType ==='SALES' && item.ProductCode === 'CVOU010009') {
          await promotion_12_cup_1000(member, item.TotalQty)
        } 
        if (member && item.DocumentType ==='CN' && item.ProductCode === 'CVOU010009') {
          await void_promotion_12_cup_1000(member)
        }
        if (member && item.ProductCode === 'CVOU010011') {
          await redeem_10_coupon(member)
        }
      } catch (error) {
        console.log('error create promotion',error);
        continue
      }
    }

    return res.send(new SuccessResponse(true, 'success', null));
  } catch (error) {
    console.log(error);
    
    return res.send(new InternalErrorResponse(false, error));
  }
}