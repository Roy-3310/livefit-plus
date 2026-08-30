const router = require("express").Router();
const coursesController = require("../controllers/courses");
const isAuth = require("../middlewares/isAuth");

router.get("/", coursesController.getOngoingCourses);
router.post("/:courseId", isAuth, coursesController.postBooking);
router.delete("/:courseId", isAuth, coursesController.deleteBooking);

module.exports = router;
