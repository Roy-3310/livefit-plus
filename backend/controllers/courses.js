const { LessThanOrEqual, MoreThan, IsNull } = require("typeorm");
const { dataSource } = require("../db/data-source");
const appError = require("../utils/appError");
const { isUuid } = require("../utils/validUtils");

const coursesController = {
  // GET /api/courses — 取得全站「進行中」的課程列表（start_at <= now < end_at，public）
  async getOngoingCourses(req, res, next) {
    const now = new Date();
    const courses = await dataSource.getRepository("Course").find({
      where: { start_at: LessThanOrEqual(now), end_at: MoreThan(now) },
      relations: { user: true, skill: true },
      order: { start_at: "ASC" },
    });

    const data = courses.map((course) => ({
      id: course.id,
      name: course.name,
      description: course.description,
      start_at: course.start_at,
      end_at: course.end_at,
      max_participants: course.max_participants,
      coach_name: course.user.name,
      skill_name: course.skill.name,
    }));
    res.json({ status: "success", data });
  },

  // POST /api/courses/:courseId — 會員報名課程（依序檢查：課程存在 → 未報名過 → 有堂數 → 未額滿）
  // 多一道保護 isUuid()
  async postBooking(req, res, next) {
    const { courseId } = req.params;
    const course = isUuid(courseId)
      ? await dataSource.getRepository("Course").findOneBy({ id: courseId })
      : null;
    if (!course) {
      return next(appError(400, "ID錯誤"));
    }

    const bookingRepo = dataSource.getRepository("CourseBooking");
    const existing = await bookingRepo.findOneBy({
      user_id: req.user.id,
      course_id: courseId,
    });
    if (existing) {
      return next(appError(400, "已經報名過此課程"));
    }

    const purchases = await dataSource
      .getRepository("CreditPurchase")
      .find({ where: { user_id: req.user.id } });
    const totalPurchased = purchases.reduce(
      (sum, p) => sum + p.purchased_credits,
      0,
    );
    const usedCount = await bookingRepo.count({
      where: { user_id: req.user.id, cancelled_at: IsNull() },
    });
    const creditRemain = totalPurchased - usedCount;
    if (creditRemain <= 0) {
      return next(appError(400, "已無可使用堂數"));
    }

    const participants = await bookingRepo.count({
      where: { course_id: courseId, cancelled_at: IsNull() },
    });
    if (participants >= course.max_participants) {
      return next(appError(400, "已達最大參加人數，無法參加"));
    }

    await bookingRepo.save({ user_id: req.user.id, course_id: courseId });
    res.status(201).json({ status: "success", data: null });
  },

  // DELETE /api/courses/:courseId — 取消課程報名（軟刪除，堂數自動歸還）
  async deleteBooking(req, res, next) {
    const { courseId } = req.params;
    const bookingRepo = dataSource.getRepository("CourseBooking");
    const booking = isUuid(courseId)
      ? await bookingRepo.findOneBy({
          user_id: req.user.id,
          course_id: courseId,
          cancelled_at: IsNull(),
        })
      : null;
    if (!booking) {
      return next(appError(400, "ID錯誤"));
    }

    const result = await bookingRepo.update(booking.id, {
      cancelled_at: new Date(),
    });
    if (result.affected === 0) {
      return next(appError(400, "取消失敗"));
    }
    res.json({ status: "success", data: null });
  },
};

module.exports = coursesController;
