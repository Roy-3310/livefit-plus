const { MoreThan } = require("typeorm");
const { dataSource } = require("../db/data-source");
const appError = require("../utils/appError");
const {
  isValidString,
  isUuid,
  isNonNegativeIntString,
} = require("../utils/validUtils");

const coachesController = {
  // GET /api/coaches?per=&page= — 取得教練分頁列表（public，不用登入）
  async getCoaches(req, res, next) {
    const { per, page } = req.query;
    if (!isNonNegativeIntString(per) || !isNonNegativeIntString(page)) {
      return next(appError(400, "欄位未填寫正確"));
    }
    const take = Number(per);
    const currentPage = Number(page);

    const coaches = await dataSource.getRepository("Coach").find({
      relations: { user: true },
      order: { created_at: "ASC" },
      skip: (currentPage - 1) * take,
      take,
    });

    const data = coaches.map((coach) => ({
      id: coach.id,
      user_id: coach.user_id,
      name: coach.user.name,
    }));
    res.json({ status: "success", data });
  },

  // GET /api/coaches/:coachId — 取得單一教練詳細資料（public，不用登入）
  async getCoachDetail(req, res, next) {
    const { coachId } = req.params;
    if (!isValidString(coachId)) {
      return next(appError(400, "欄位未填寫正確"));
    }
    const coach = isUuid(coachId)
      ? await dataSource
          .getRepository("Coach")
          .findOne({ where: { id: coachId }, relations: { user: true } })
      : null;
    if (!coach) {
      return next(appError(400, "找不到該教練"));
    }

    const links = await dataSource.getRepository("CoachLinkSkill").find({
      where: { coach_id: coach.id },
      relations: { skill: true },
    });

    res.json({
      status: "success",
      data: {
        user: { name: coach.user.name, role: coach.user.role },
        coach: {
          id: coach.id,
          user_id: coach.user_id,
          experience_years: coach.experience_years,
          description: coach.description,
          profile_image_url: coach.profile_image_url,
          created_at: coach.created_at,
          updated_at: coach.updated_at,
          skills: links.map((link) => link.skill.name),
        },
      },
    });
  },

  // GET /api/coaches/:coachId/courses — 取得指定教練「未結束」的課程列表（end_at > now，public）
  async getCoachCourses(req, res, next) {
    const { coachId } = req.params;
    if (!isValidString(coachId)) {
      return next(appError(400, "欄位未填寫正確"));
    }
    const coach = isUuid(coachId)
      ? await dataSource
          .getRepository("Coach")
          .findOne({ where: { id: coachId }, relations: { user: true } })
      : null;
    if (!coach) {
      return next(appError(400, "找不到該教練"));
    }

    const courses = await dataSource.getRepository("Course").find({
      where: { user_id: coach.user_id, end_at: MoreThan(new Date()) },
      relations: { skill: true },
      order: { start_at: "ASC" },
    });

    const data = courses.map((course) => ({
      id: course.id,
      name: course.name,
      description: course.description,
      start_at: course.start_at,
      end_at: course.end_at,
      max_participants: course.max_participants,
      coach_name: coach.user.name,
      skill_name: course.skill.name,
    }));
    res.json({ status: "success", data });
  },
};

module.exports = coachesController;
