const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { dataSource } = require("../db/data-source");
const config = require("../config");
const appError = require("../utils/appError");
const { isValidString, isValidPassword } = require("../utils/validUtils");

const PW_ERR = "密碼不符合規則，需要包含英文數字大小寫，最短8個字，最長16個字";

const usersController = {
  // POST /api/users/signup — 註冊新會員，role 固定 USER
  async signup(req, res, next) {
    const { name, email, password } = req.body;
    if (
      !isValidString(name) ||
      !isValidString(email) ||
      !isValidString(password)
    ) {
      return next(appError(400, "欄位未填寫正確"));
    }
    if (!isValidPassword(password)) {
      return next(appError(400, PW_ERR));
    }
    const userRepo = dataSource.getRepository("User");
    const findUser = await userRepo.findOneBy({
      email: email.trim().toLowerCase(),
    });
    if (findUser) {
      next(appError(409, "Email 已被使用"));
      return;
    }
    const hashed = await bcrypt.hash(password, 10);
    const newUser = await userRepo.save({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashed,
      role: "USER",
    });
    res.status(201).json({
      status: "success",
      data: { user: { id: newUser.id, name: newUser.name } },
    });
  },
  // POST /api/users/login — 登入並取得 JWT token
  async login(req, res, next) {
    const { email, password } = req.body;
    if (!isValidString(email) || !isValidString(password)) {
      return next(appError(400, "欄位未填寫正確"));
    }
    if (!isValidPassword(password)) {
      return next(appError(400, PW_ERR));
    }
    const userRepo = dataSource.getRepository("User");
    const findUser = await userRepo.findOneBy({
      email: email.trim().toLowerCase(),
    });
    if (!findUser) {
      return next(appError(400, "使用者不存在或密碼輸入錯誤"));
    }
    const match = await bcrypt.compare(password, findUser.password);
    if (!match) {
      return next(appError(400, "使用者不存在或密碼輸入錯誤"));
    }
    const token = jwt.sign(
      { id: findUser.id, role: findUser.role },
      config.get("secret.jwtSecret"),
      { expiresIn: config.get("secret.jwtExpiresDay") },
    );
    res.status(201).json({
      status: "success",
      data: { token, user: { name: findUser.name } },
    });
  },
  // GET /api/users/profile — 取得本人的個人資料
  async getProfile(req, res, next) {
    res.json({
      status: "success",
      data: { user: { name: req.user.name, email: req.user.email } },
    });
  },
  // PUT /api/users/profile — 更新本人的暱稱
  async putProfile(req, res, next) {
    const { name } = req.body;
    if (!isValidString(name)) {
      return next(appError(400, "欄位未填寫正確"));
    }
    if (name.trim() === req.user.name) {
      return next(appError(400, "新名字不能與原本相同"));
    }
    const userRepo = dataSource.getRepository("User");
    await userRepo.update(req.user.id, { name: name.trim() });
    res.json({
      status: "success",
      data: { user: { name: name.trim() } },
    });
  },
  // PUT /api/users/password — 用舊密碼換新密碼
  async putPassword(req, res, next) {
    const { password, new_password, confirm_new_password } = req.body;
    if (
      !isValidString(password) ||
      !isValidString(new_password) ||
      !isValidString(confirm_new_password)
    ) {
      return next(appError(400, "欄位未填寫正確"));
    }
    if (
      !isValidPassword(password) ||
      !isValidPassword(new_password) ||
      !isValidPassword(confirm_new_password)
    ) {
      return next(appError(400, PW_ERR));
    }
    if (new_password === password) {
      return next(appError(400, "新密碼不能與舊密碼相同"));
    }
    if (new_password !== confirm_new_password) {
      return next(appError(400, "新密碼與確認新密碼不一致"));
    }
    const match = await bcrypt.compare(password, req.user.password);
    if (!match) {
      return next(appError(400, "舊密碼輸入錯誤"));
    }
    const hashed = await bcrypt.hash(new_password, 10);
    const userRepo = dataSource.getRepository("User");
    await userRepo.update(req.user.id, { password: hashed });
    res.json({ status: "success" });
  },
  // GET /api/users/credit-package — 取得本人的購買方案紀錄
  async getCreditPackage(req, res, next) {
    const purchases = await dataSource.getRepository("CreditPurchase").find({
      where: { user_id: req.user.id },
      relations: { creditPackage: true },
      order: { purchase_at: "DESC" },
    });
    const data = purchases.map((purchase) => ({
      name: purchase.creditPackage.name,
      purchased_credits: purchase.purchased_credits,
      price_paid: purchase.price_paid,
      purchase_at: purchase.purchase_at,
    }));
    res.json({ status: "success", data });
  },
  // GET /api/users/courses — 取得本人的課表與剩餘堂數
  async getCourses(req, res, next) {
    const purchases = await dataSource.getRepository("CreditPurchase").find({
      where: { user_id: req.user.id },
    });
    const creditRemainTotal = purchases.reduce(
      (sum, p) => sum + p.purchased_credits,
      0,
    );

    const bookings = await dataSource.getRepository("CourseBooking").find({
      where: { user_id: req.user.id },
      relations: { course: { user: true } },
      order: { course: { start_at: "ASC" } },
    });

    const creditUsage = bookings.filter((b) => b.cancelled_at === null).length;
    const courseBooking = bookings
      .map((booking) => ({
        course_id: booking.course.id,
        name: booking.course.name,
        start_at: booking.course.start_at,
        end_at: booking.course.end_at,
        meeting_url: booking.course.meeting_url,
        coach_name: booking.course.user.name,
        cancelled_at: booking.cancelled_at,
      }))
      .sort((a, b) => new Date(a.start_at) - new Date(b.start_at));

    res.json({
      status: "success",
      data: {
        credit_remain: creditRemainTotal - creditUsage,
        credit_usage: creditUsage,
        course_booking: courseBooking,
      },
    });
  },
};

module.exports = usersController;
