/**
 * 假資料：10 位教練（users role=COACH + coaches + coach_link_skill）＋ 10 筆健身方案。
 * 自成一體、不 require 任何 entity（migration 應為不可變快照）。
 * 全部 INSERT 都 ON CONFLICT DO NOTHING，可安全重跑。
 * 教練密碼統一為 "Coach1234"（下方為其 bcrypt hash）。
 * 大頭貼取自 https://unsplash.com/s/photos/coach
 */
const PW = "$2b$10$fOvh/ub8Xni4h4HpJpej5e.H5PqRh/egmvRY/nYWwWYJq6qTIWT72";
const IMG = "https://images.unsplash.com/photo-";
const Q = "?auto=format&fit=crop&w=800&q=80";

const SKILLS = [
  "重量訓練", "有氧運動", "瑜伽", "皮拉提斯", "拳擊有氧",
  "體態雕塑", "運動按摩", "營養規劃", "TRX 懸吊訓練", "核心訓練",
];

// 大頭貼皆為單人正面照、且與姓名性別相符（取自 https://unsplash.com/s/photos/coach）
const COACHES = [
  ["王志明", "coach.wang@fitness.test", 8, "專攻重量訓練與體態雕塑，擅長依學員身體狀況設計漸進式課表，協助超過 300 位學員完成減脂與增肌目標。", "1758875568932-0eefd3e60090", ["重量訓練", "體態雕塑", "核心訓練"]],
  ["林怡君", "coach.lin@fitness.test", 6, "國際認證瑜伽與皮拉提斯教練，著重呼吸控制與脊椎健康，課程風格溫和且循序漸進，適合久坐上班族。", "1758875569110-f47cf6dc49da", ["瑜伽", "皮拉提斯", "核心訓練"]],
  ["陳建豪", "coach.chen@fitness.test", 10, "前大專籃球隊體能教練，專長爆發力與敏捷性訓練，善於帶領團體課程並維持高昂運動氛圍。", "1621787279751-2baabc22d976", ["有氧運動", "核心訓練", "重量訓練"]],
  ["張美玲", "coach.chang@fitness.test", 5, "產後恢復與女性體態專家，結合皮拉提斯與輕重量訓練，協助學員找回核心肌群與骨盆穩定。", "1746559845070-10aa66800280", ["皮拉提斯", "體態雕塑", "營養規劃"]],
  ["黃冠宇", "coach.huang@fitness.test", 12, "運動科學碩士，專精肌力與體能（S&C）訓練，擅長為健力與健美比賽選手規劃週期化課表。", "1652400744403-8f29705bd6a5", ["重量訓練", "營養規劃", "核心訓練"]],
  ["吳雅婷", "coach.wu@fitness.test", 4, "拳擊有氧與高強度間歇訓練（HIIT）教練，課程節奏明快，適合想要快速燃脂並釋放壓力的學員。", "1581423880338-b9e4f9718df6", ["拳擊有氧", "有氧運動"]],
  ["劉俊傑", "coach.liu@fitness.test", 7, "TRX 懸吊訓練與功能性訓練專家，強調全身協調與關節活動度，改善姿勢不良與運動表現。", "1704223523169-52feeed90365", ["TRX 懸吊訓練", "核心訓練", "運動按摩"]],
  ["蔡宜蓁", "coach.tsai@fitness.test", 9, "營養師背景的體重管理教練，擅長飲食紀錄分析與行為調整，讓學員在不極端節食下穩定達標。", "1692197174597-1d85555c9b33", ["營養規劃", "體態雕塑", "有氧運動"]],
  ["鄭家豪", "coach.cheng@fitness.test", 11, "銀髮族與慢性病族群運動指導經驗豐富，課程著重安全性與生活功能，協助長輩維持行動力。", "1661874117570-31e6b5ff325f", ["核心訓練", "有氧運動", "運動按摩"]],
  ["許庭瑄", "coach.hsu@fitness.test", 3, "新生代體態雕塑教練，擅長臀腿線條與上半身訓練，課程搭配影像紀錄追蹤學員進步幅度。", "1623594675959-02360202d4d6", ["體態雕塑", "重量訓練"]],
];

const PLANS = [
  ["體驗方案", 1, 900],
  ["入門 4 堂方案", 4, 3200],
  ["基礎 8 堂方案", 8, 6000],
  ["進階 12 堂方案", 12, 8400],
  ["標準 16 堂方案", 16, 10800],
  ["強化 24 堂方案", 24, 15600],
  ["季度 32 堂方案", 32, 19800],
  ["半年 48 堂方案", 48, 28800],
  ["年度 96 堂方案", 96, 52800],
  ["企業團體 120 堂方案", 120, 60000],
];

module.exports = class SeedFakeData1788094200000 {
  name = "SeedFakeData1788094200000";

  async up(queryRunner) {
    // 技能
    await queryRunner.query(
      `INSERT INTO skills (name) SELECT unnest($1::text[]) ON CONFLICT (name) DO NOTHING`,
      [SKILLS],
    );

    // 教練 User
    const userValues = COACHES.map((c) => [c[0], c[1], PW, "COACH"]);
    await queryRunner.query(
      `INSERT INTO users (name, email, password, role)
       SELECT * FROM unnest($1::text[], $2::text[], $3::text[], $4::text[])
       ON CONFLICT (email) DO NOTHING`,
      [
        userValues.map((v) => v[0]),
        userValues.map((v) => v[1]),
        userValues.map((v) => v[2]),
        userValues.map((v) => v[3]),
      ],
    );

    // Coach 本體（用 email 找回 user_id）
    await queryRunner.query(
      `INSERT INTO coaches (user_id, experience_years, description, profile_image_url)
       SELECT u.id, v.exp, v.descr, v.img
       FROM unnest($1::text[], $2::int[], $3::text[], $4::text[]) AS v(email, exp, descr, img)
       JOIN users u ON u.email = v.email
       ON CONFLICT (user_id) DO NOTHING`,
      [
        COACHES.map((c) => c[1]),
        COACHES.map((c) => c[2]),
        COACHES.map((c) => c[3]),
        COACHES.map((c) => `${IMG}${c[4]}${Q}`),
      ],
    );

    // 教練 ↔ 技能
    const linkEmails = [];
    const linkSkills = [];
    for (const c of COACHES) {
      for (const s of c[5]) {
        linkEmails.push(c[1]);
        linkSkills.push(s);
      }
    }
    await queryRunner.query(
      `INSERT INTO coach_link_skill (coach_id, skill_id)
       SELECT co.id, sk.id
       FROM unnest($1::text[], $2::text[]) AS v(email, skill_name)
       JOIN users u ON u.email = v.email
       JOIN coaches co ON co.user_id = u.id
       JOIN skills sk ON sk.name = v.skill_name
       ON CONFLICT (coach_id, skill_id) DO NOTHING`,
      [linkEmails, linkSkills],
    );

    // 健身方案
    await queryRunner.query(
      `INSERT INTO credit_packages (name, credit_amount, price)
       SELECT * FROM unnest($1::text[], $2::int[], $3::int[])
       ON CONFLICT (name) DO NOTHING`,
      [PLANS.map((p) => p[0]), PLANS.map((p) => p[1]), PLANS.map((p) => p[2])],
    );
  }

  async down(queryRunner) {
    await queryRunner.query(
      `DELETE FROM coach_link_skill WHERE coach_id IN (
         SELECT c.id FROM coaches c JOIN users u ON u.id = c.user_id
         WHERE u.email = ANY($1::text[]))`,
      [COACHES.map((c) => c[1])],
    );
    await queryRunner.query(
      `DELETE FROM coaches WHERE user_id IN (SELECT id FROM users WHERE email = ANY($1::text[]))`,
      [COACHES.map((c) => c[1])],
    );
    await queryRunner.query(`DELETE FROM users WHERE email = ANY($1::text[])`, [
      COACHES.map((c) => c[1]),
    ]);
    await queryRunner.query(
      `DELETE FROM credit_packages WHERE name = ANY($1::text[])`,
      [PLANS.map((p) => p[0])],
    );
    // 只刪掉不再被任何 coach / course 參照的技能
    await queryRunner.query(
      `DELETE FROM skills WHERE name = ANY($1::text[])
         AND id NOT IN (SELECT skill_id FROM coach_link_skill)
         AND id NOT IN (SELECT skill_id FROM courses)`,
      [SKILLS],
    );
  }
};
