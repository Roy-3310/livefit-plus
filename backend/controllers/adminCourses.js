const { IsNull } = require("typeorm");
const { dataSource } = require("../db/data-source");
const appError = require("../utils/appError");
const {
  isValidString,
  isInteger,
  isValidHttpsUrl,
} = require("../utils/validUtils");

function getCourseStatus(startAt, endAt) {
  const now = Date.now();
  if (now < new Date(startAt).getTime()) return "尚未開始";
  if (now > new Date(endAt).getTime()) return "已結束";
  return "進行中";
}

function isValidCourseBody(body) {
  const {
    skill_id,
    name,
    description,
    start_at,
    end_at,
    max_participants,
    meeting_url,
  } = body;
  return (
    isValidString(skill_id) &&
    isValidString(name) &&
    isValidString(description) &&
    isValidString(start_at) &&
    isValidString(end_at) &&
    isInteger(max_participants) &&
    max_participants >= 0 &&
    isValidHttpsUrl(meeting_url)
  );
}

const adminCoursesController = {
  // GET /api/admin/coaches/courses — 取得教練本人開設的全部課程列表
  async getCourses(req, res, next) {
    const courseRepo = dataSource.getRepository("Course");
    const courses = await courseRepo.find({
      where: { user_id: req.user.id },
      order: { start_at: "ASC" },
    });

    const bookingRepo = dataSource.getRepository("CourseBooking");
    const data = await Promise.all(
      courses.map(async (course) => {
        const participants = await bookingRepo.count({
          where: { course_id: course.id, cancelled_at: IsNull() },
        });
        return {
          id: course.id,
          name: course.name,
          status: getCourseStatus(course.start_at, course.end_at),
          start_at: course.start_at,
          end_at: course.end_at,
          max_participants: course.max_participants,
          meeting_url: course.meeting_url,
          participants,
        };
      }),
    );

    res.json({ status: "success", data });
  },

  // POST /api/admin/coaches/courses — 教練開設新課程
  async postCourse(req, res, next) {
    if (!isValidCourseBody(req.body)) {
      return next(appError(400, "欄位未填寫正確"));
    }
    const {
      skill_id,
      name,
      description,
      start_at,
      end_at,
      max_participants,
      meeting_url,
    } = req.body;

    const course = await dataSource.getRepository("Course").save({
      user_id: req.user.id,
      skill_id,
      name: name.trim(),
      description: description.trim(),
      start_at,
      end_at,
      max_participants,
      meeting_url: meeting_url.trim(),
    });

    res.status(201).json({ status: "success", data: { course } });
  },

  // GET /api/admin/coaches/courses/:courseId — 取得單一課程詳情（owner-scoped，扁平物件）
  async getCourseDetail(req, res, next) {
    const { courseId } = req.params;
    const course = await dataSource.getRepository("Course").findOne({
      where: { id: courseId, user_id: req.user.id },
      relations: { skill: true },
    });
    if (!course) {
      return next(appError(400, "課程不存在"));
    }

    res.json({
      status: "success",
      data: {
        id: course.id,
        name: course.name,
        description: course.description,
        start_at: course.start_at,
        end_at: course.end_at,
        max_participants: course.max_participants,
        skill_name: course.skill.name,
        skill_id: course.skill_id,
        meeting_url: course.meeting_url,
      },
    });
  },

  // PUT /api/admin/coaches/courses/:courseId — 更新單一課程（owner-scoped，全欄位必填）
  async putCourse(req, res, next) {
    if (!isValidCourseBody(req.body)) {
      return next(appError(400, "欄位未填寫正確"));
    }
    const { courseId } = req.params;
    const {
      skill_id,
      name,
      description,
      start_at,
      end_at,
      max_participants,
      meeting_url,
    } = req.body;

    const courseRepo = dataSource.getRepository("Course");
    const course = await courseRepo.findOneBy({
      id: courseId,
      user_id: req.user.id,
    });
    if (!course) {
      return next(appError(400, "課程不存在"));
    }

    await courseRepo.update(course.id, {
      skill_id,
      name: name.trim(),
      description: description.trim(),
      start_at,
      end_at,
      max_participants,
      meeting_url: meeting_url.trim(),
    });
    const updated = await courseRepo.findOneBy({ id: course.id });

    res.json({ status: "success", data: { course: updated } });
  },
};

module.exports = adminCoursesController;
