const router = require("express").Router();
const adminCoachesController = require("../controllers/adminCoaches");
const isAuth = require("../middlewares/isAuth");
const isCoach = require("../middlewares/isCoach");

router.post("/:userId", adminCoachesController.postUpgradeCoach);
router.get("/", isAuth, isCoach, adminCoachesController.getCoachProfile);
router.put("/", isAuth, isCoach, adminCoachesController.putCoachProfile);

module.exports = router;
