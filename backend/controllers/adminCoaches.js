const { dataSource } = require("../db/data-source");
const appError = require("../utils/appError");
const {
  isValidString,
  isInteger,
  isValidHttpsUrl,
} = require("../utils/validUtils");

const adminCoachesController = {
  // POST /api/admin/coaches/:userId — 將指定使用者升級為教練（public，不需登入）
  async postUpgradeCoach(req, res, next) {
    const { userId } = req.params;
    const { experience_years, description, profile_image_url } = req.body;

    if (
      !isInteger(experience_years) ||
      experience_years < 0 ||
      !isValidString(description)
    ) {
      return next(appError(400, "欄位未填寫正確"));
    }
    let profileImageUrl = null;
    if (profile_image_url !== undefined && profile_image_url !== "") {
      if (!isValidHttpsUrl(profile_image_url)) {
        return next(appError(400, "欄位未填寫正確"));
      }
      profileImageUrl = profile_image_url.trim();
    }

    const userRepo = dataSource.getRepository("User");
    const findUser = await userRepo.findOneBy({ id: userId });
    if (!findUser) {
      return next(appError(400, "使用者不存在"));
    }
    if (findUser.role === "COACH") {
      return next(appError(409, "使用者已經是教練"));
    }

    const coachRepo = dataSource.getRepository("Coach");
    const newCoach = await coachRepo.save({
      user_id: userId,
      experience_years,
      description: description.trim(),
      profile_image_url: profileImageUrl,
    });
    await userRepo.update(userId, { role: "COACH" });

    res.status(201).json({
      status: "success",
      data: {
        user: { name: findUser.name, role: "COACH" },
        coach: newCoach,
      },
    });
  },

  // GET /api/admin/coaches — 取得教練本人的後台資料（含技能清單）
  async getCoachProfile(req, res, next) {
    const coach = await dataSource
      .getRepository("Coach")
      .findOneBy({ user_id: req.user.id });
    const links = await dataSource
      .getRepository("CoachLinkSkill")
      .find({ where: { coach_id: coach.id } });

    res.json({
      status: "success",
      data: {
        id: coach.id,
        experience_years: coach.experience_years,
        description: coach.description,
        profile_image_url: coach.profile_image_url,
        skill_ids: links.map((link) => link.skill_id),
      },
    });
  },

  // PUT /api/admin/coaches — 更新教練本人的後台資料（skill_ids 整批覆蓋）
  async putCoachProfile(req, res, next) {
    const { experience_years, description, profile_image_url, skill_ids } =
      req.body;

    if (
      !isInteger(experience_years) ||
      experience_years < 0 ||
      !isValidString(description) ||
      !isValidHttpsUrl(profile_image_url) ||
      !Array.isArray(skill_ids) ||
      skill_ids.length === 0 ||
      !skill_ids.every((id) => isValidString(id))
    ) {
      return next(appError(400, "欄位未填寫正確"));
    }

    const coachRepo = dataSource.getRepository("Coach");
    const coach = await coachRepo.findOneBy({ user_id: req.user.id });
    const trimmedDescription = description.trim();
    const trimmedProfileImageUrl = profile_image_url.trim();

    await dataSource.transaction(async (manager) => {
      await manager.update("Coach", coach.id, {
        experience_years,
        description: trimmedDescription,
        profile_image_url: trimmedProfileImageUrl,
      });
      await manager.delete("CoachLinkSkill", { coach_id: coach.id });
      await manager.save(
        "CoachLinkSkill",
        skill_ids.map((skill_id) => ({ coach_id: coach.id, skill_id })),
      );
    });

    res.json({
      status: "success",
      data: {
        id: coach.id,
        experience_years,
        description: trimmedDescription,
        profile_image_url: trimmedProfileImageUrl,
        skill_ids,
      },
    });
  },
};

module.exports = adminCoachesController;
