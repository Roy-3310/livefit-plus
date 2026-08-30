// controllers/creditPackage.js
const { dataSource } = require("../db/data-source");
const appError = require("../utils/appError");
const { isValidString, isInteger, isUuid } = require("../utils/validUtils");

const creditPackageController = {
  // GET /api/credit-package — 取得全部堂數方案列表
  async getCreditPackages(req, res, next) {
    const creditPackages = await dataSource
      .getRepository("CreditPackage")
      .find({
        select: { id: true, name: true, credit_amount: true, price: true },
        order: { created_at: "ASC" },
      });
    res.json({ status: "success", data: creditPackages });
    return;
  },

  // POST /api/credit-package — 新增一筆堂數方案（名稱不可重複）
  async postCreditPackage(req, res, next) {
    const { name, credit_amount, price } = req.body;
    if (
      !isValidString(name) ||
      !isInteger(credit_amount) ||
      credit_amount < 0 ||
      !isInteger(price) ||
      price < 0
    ) {
      next(appError(400, "欄位未填寫正確"));
      return;
    }
    const creditPackageRepo = dataSource.getRepository("CreditPackage");
    const existing = await creditPackageRepo.findOneBy({ name: name.trim() });
    if (existing) {
      next(appError(409, "資料重複"));
      return;
    }
    const creditPackage = await creditPackageRepo.save({
      name: name.trim(),
      credit_amount,
      price,
    });
    res.json({ status: "success", data: creditPackage });
  },

  // POST /api/credit-package/:creditPackageId — 會員購買方案，堂數與金額依方案帶入
  async purchase(req, res, next) {
    const repo = dataSource.getRepository("CreditPackage");
    const pkg = await repo.findOneBy({ id: req.params.creditPackageId });
    if (!pkg) {
      return next(appError(400, "ID錯誤"));
    }
    const purchaseRepo = dataSource.getRepository("CreditPurchase");
    await purchaseRepo.save({
      user_id: req.user.id,
      credit_package_id: pkg.id,
      purchased_credits: pkg.credit_amount,
      price_paid: pkg.price,
    });
    res.json({ status: "success", data: null });
  },

  // DELETE /api/credit-package/:creditPackageId — 依 id 刪除一筆方案
  async deleteCreditPackage(req, res, next) {
    try {
      const { creditPackageId } = req.params;
      const result = await dataSource
        .getRepository("CreditPackage")
        .delete(creditPackageId);
      if (result.affected === 0) {
        next(appError(400, "ID錯誤"));
        return;
      }
      res.json({ status: "success" });
    } catch (error) {
      console.error(error);
      next(error);
    }
  },
};
module.exports = creditPackageController;
