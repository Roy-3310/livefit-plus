const jwt = require("jsonwebtoken");
const { dataSource } = require("../db/data-source");
const config = require("../config");

// 軟驗證：有合法 Bearer token 就把 req.user 掛上；沒有 / 無效也放行（req.user 留 undefined）。
// 用於訪客也能使用的端點（AI 客服單次問答）。
async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next();
    }
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, config.get("secret.jwtSecret"));
    const findUser = await dataSource
      .getRepository("User")
      .findOneBy({ id: decoded.id });
    if (findUser) {
      req.user = findUser;
    }
  } catch {
    // 忽略任何驗證錯誤，維持訪客身分
  }
  next();
}

module.exports = optionalAuth;
