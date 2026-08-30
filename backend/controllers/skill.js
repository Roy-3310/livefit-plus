const { dataSource } = require("../db/data-source");
const appError = require("../utils/appError");
const { isValidString } = require("../utils/validUtils");

const skillController = {
  // GET /api/coaches/skill — 取得全部技能列表
  async getSkills(req, res, next) {
    const skills = await dataSource.getRepository("Skill").find({
      select: { id: true, name: true },
      order: { created_at: "ASC" },
    });
    res.json({ status: "success", data: skills });
    return;
  },

  // POST /api/coaches/skill — 新增一筆技能（名稱不可重複）
  async postSkill(req, res, next) {
    const { name } = req.body;
    if (!isValidString(name)) {
      next(appError(400, "欄位未填寫正確"));
      return;
    }
    const skillRepo = dataSource.getRepository("Skill");
    const findSkill = await skillRepo.findOneBy({ name: name.trim() });
    if (findSkill) {
      next(appError(409, "資料重複"));
      return;
    }
    const newSkill = await skillRepo.save({ name: name.trim() });
    res.json({ status: "success", data: newSkill });
  },

  // DELETE /api/coaches/skill/:skillId — 依 id 刪除一筆技能
  async deleteSkill(req, res, next) {
    try {
      const { skillId } = req.params;
      const result = await dataSource.getRepository("Skill").delete(skillId);
      if (result.affected === 0) {
        next(appError(400, "ID錯誤"));
        return;
      }
      res.json({ status: "success" });
    } catch (error) {
      console.error(error);
      next(error);
    }
  },
};
module.exports = skillController;
