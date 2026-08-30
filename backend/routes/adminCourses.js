const router = require("express").Router();
const adminCoursesController = require("../controllers/adminCourses");
const isAuth = require("../middlewares/isAuth");
const isCoach = require("../middlewares/isCoach");

router.get("/", isAuth, isCoach, adminCoursesController.getCourses);
router.post("/", isAuth, isCoach, adminCoursesController.postCourse);
router.get("/:courseId", isAuth, adminCoursesController.getCourseDetail);
router.put("/:courseId", isAuth, adminCoursesController.putCourse);

module.exports = router;
