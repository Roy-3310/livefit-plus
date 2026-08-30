const { In, IsNull } = require("typeorm");
const { dataSource } = require("../db/data-source");
const appError = require("../utils/appError");

const MONTH_NAMES = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

const adminRevenueController = {
  // GET /api/admin/coaches/revenue?month= — 取得教練本人指定月份的營收統計
  async getRevenue(req, res, next) {
    const { month } = req.query;
    const monthIndex = MONTH_NAMES.indexOf(month);
    if (monthIndex === -1) {
      return next(appError(400, "欄位未填寫正確"));
    }

    const year = new Date().getFullYear();
    const rangeStart = new Date(Date.UTC(year, monthIndex, 1)).getTime();
    const rangeEnd = new Date(Date.UTC(year, monthIndex + 1, 1)).getTime();

    const courses = await dataSource.getRepository("Course").find({
      where: { user_id: req.user.id },
      select: { id: true },
    });
    const courseIds = courses.map((course) => course.id);

    const bookings = courseIds.length
      ? await dataSource.getRepository("CourseBooking").find({
          where: { course_id: In(courseIds), cancelled_at: IsNull() },
        })
      : [];
    const monthBookings = bookings.filter((booking) => {
      const createdAt = new Date(booking.created_at).getTime();
      return createdAt >= rangeStart && createdAt < rangeEnd;
    });

    const courseCount = monthBookings.length;
    const participants = new Set(monthBookings.map((b) => b.user_id)).size;

    const packages = await dataSource.getRepository("CreditPackage").find();
    const totalPrice = packages.reduce((sum, p) => sum + Number(p.price), 0);
    const totalCredits = packages.reduce(
      (sum, p) => sum + Number(p.credit_amount),
      0,
    );
    const perCreditPrice = totalCredits > 0 ? totalPrice / totalCredits : 0;
    const revenue = Math.floor(courseCount * perCreditPrice);

    res.json({
      status: "success",
      data: { total: { revenue, participants, course_count: courseCount } },
    });
  },
};

module.exports = adminRevenueController;
