const sequelize = require("../config/connect");
const COUPON = require("../model/coupon");
const COUPON_ITEM = require("../model/coupon_item");

async function am_to_pm_deal(member) {
  let coupon_item = await COUPON_ITEM.findOne({
    where: { PROFILE_ID: null },
    include: {
      model: COUPON,
      where: { COUPON_ID: 46 },
    },
  });
  if (coupon_item) {
    coupon_item.PROFILE_ID = member.PROFILE_ID;
    coupon_item.REDEEM_DATE = new Date();
    await coupon_item.save();
  }
}

async function promotion_12_cup_1000(member, qty) {
  const t = await sequelize.transaction();
  try {
    let total_qty = qty * 12
    for (let i = 1; i <= total_qty; i++) {
      let coupon_item = await COUPON_ITEM.findOne({
        where: { PROFILE_ID: null },
        include: {
          model: COUPON,
          where: { COUPON_ID: 141 },
        },
        lock: true,        
        skipLocked: true, 
        transaction: t 
      });
      if (coupon_item) {
        coupon_item.PROFILE_ID = member.PROFILE_ID;
        coupon_item.REDEEM_DATE = new Date();
        await coupon_item.save({ transaction: t });
      } else {
        console.warn(`promotion_12_cup_1000 ไม่เจอคูปองพอในรอบที่ ${i + 1}`);
        break;
      }
    }
    await t.commit();
  } catch (error) {
    await t.rollback();
    console.error('promotion_12_cup_1000 แจกคูปองล้มเหลว :', error);
  }
}

async function void_promotion_12_cup_1000(member) {
  let coupon_item = await COUPON_ITEM.findAll({
    where: { PROFILE_ID: member.PROFILE_ID },
    include: {
      model: COUPON,
      where: { COUPON_ID: 141 },
    }
  });

  for (const item of coupon_item) {
    let coupon_item = await COUPON_ITEM.findOne({
      where : {
        COUPON_ITEM_ID : item.COUPON_ITEM_ID
      }
    });
    coupon_item.STATUS_USED = 'VOID'
    coupon_item.save()
  }
}

async function redeem_10_coupon(member) {
  const t = await sequelize.transaction();
  try {
    for (let i = 1; i <= 10; i++) {
      let coupon_item = await COUPON_ITEM.findOne({
        where: { PROFILE_ID: null },
        include: {
          model: COUPON,
          where: { COUPON_ID: 157 },
        },
        lock: true,        
        skipLocked: true, 
        transaction: t 
      });
      if (coupon_item) {
        coupon_item.PROFILE_ID = member.PROFILE_ID;
        coupon_item.REDEEM_DATE = new Date();
        await coupon_item.save({ transaction: t });
      } else {
        console.warn(`redeem_10_coupon ไม่เจอคูปองพอในรอบที่ ${i + 1}`);
        break;
      }
    }
    await t.commit();
  } catch (error) {
    await t.rollback();
    console.error('redeem_10_coupon แจกคูปองล้มเหลว :', error);
  }
}

module.exports = {
  am_to_pm_deal,
  promotion_12_cup_1000,
  void_promotion_12_cup_1000,
  redeem_10_coupon
};