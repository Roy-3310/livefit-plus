// 產生假資料：10 位教練（含對應 User 與技能關聯）＋ 10 筆健身方案（堂數方案）
// 執行方式：
//   本機對 docker 資料庫： DB_HOST=127.0.0.1 DB_PORT=5433 npm run seed
//   容器內：               docker exec llmproject-backend-1 npm run seed
//
// 註：同一份假資料也做成了 migration（db/migrations/*-SeedFakeData.js），
//     正式部署走 `npm run migration:run`；這支腳本適合本機隨手補資料。
const bcrypt = require("bcryptjs");
const { dataSource } = require("../db/data-source");

// 教練大頭貼：單人正面照、與姓名性別相符（取自 https://unsplash.com/s/photos/coach）
const IMG = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`;

const SKILLS = [
  "重量訓練",
  "有氧運動",
  "瑜伽",
  "皮拉提斯",
  "拳擊有氧",
  "體態雕塑",
  "運動按摩",
  "營養規劃",
  "TRX 懸吊訓練",
  "核心訓練",
];

const COACHES = [
  {
    name: "王志明",
    email: "coach.wang@fitness.test",
    experience_years: 8,
    description:
      "專攻重量訓練與體態雕塑，擅長依學員身體狀況設計漸進式課表，協助超過 300 位學員完成減脂與增肌目標。",
    image: IMG("1758875568932-0eefd3e60090"),
    skills: ["重量訓練", "體態雕塑", "核心訓練"],
  },
  {
    name: "林怡君",
    email: "coach.lin@fitness.test",
    experience_years: 6,
    description:
      "國際認證瑜伽與皮拉提斯教練，著重呼吸控制與脊椎健康，課程風格溫和且循序漸進，適合久坐上班族。",
    image: IMG("1758875569110-f47cf6dc49da"),
    skills: ["瑜伽", "皮拉提斯", "核心訓練"],
  },
  {
    name: "陳建豪",
    email: "coach.chen@fitness.test",
    experience_years: 10,
    description:
      "前大專籃球隊體能教練，專長爆發力與敏捷性訓練，善於帶領團體課程並維持高昂運動氛圍。",
    image: IMG("1621787279751-2baabc22d976"),
    skills: ["有氧運動", "核心訓練", "重量訓練"],
  },
  {
    name: "張美玲",
    email: "coach.chang@fitness.test",
    experience_years: 5,
    description:
      "產後恢復與女性體態專家，結合皮拉提斯與輕重量訓練，協助學員找回核心肌群與骨盆穩定。",
    image: IMG("1746559845070-10aa66800280"),
    skills: ["皮拉提斯", "體態雕塑", "營養規劃"],
  },
  {
    name: "黃冠宇",
    email: "coach.huang@fitness.test",
    experience_years: 12,
    description:
      "運動科學碩士，專精肌力與體能（S&C）訓練，擅長為健力與健美比賽選手規劃週期化課表。",
    image: IMG("1652400744403-8f29705bd6a5"),
    skills: ["重量訓練", "營養規劃", "核心訓練"],
  },
  {
    name: "吳雅婷",
    email: "coach.wu@fitness.test",
    experience_years: 4,
    description:
      "拳擊有氧與高強度間歇訓練（HIIT）教練，課程節奏明快，適合想要快速燃脂並釋放壓力的學員。",
    image: IMG("1581423880338-b9e4f9718df6"),
    skills: ["拳擊有氧", "有氧運動"],
  },
  {
    name: "劉俊傑",
    email: "coach.liu@fitness.test",
    experience_years: 7,
    description:
      "TRX 懸吊訓練與功能性訓練專家，強調全身協調與關節活動度，改善姿勢不良與運動表現。",
    image: IMG("1704223523169-52feeed90365"),
    skills: ["TRX 懸吊訓練", "核心訓練", "運動按摩"],
  },
  {
    name: "蔡宜蓁",
    email: "coach.tsai@fitness.test",
    experience_years: 9,
    description:
      "營養師背景的體重管理教練，擅長飲食紀錄分析與行為調整，讓學員在不極端節食下穩定達標。",
    image: IMG("1692197174597-1d85555c9b33"),
    skills: ["營養規劃", "體態雕塑", "有氧運動"],
  },
  {
    name: "鄭家豪",
    email: "coach.cheng@fitness.test",
    experience_years: 11,
    description:
      "銀髮族與慢性病族群運動指導經驗豐富，課程著重安全性與生活功能，協助長輩維持行動力。",
    image: IMG("1661874117570-31e6b5ff325f"),
    skills: ["核心訓練", "有氧運動", "運動按摩"],
  },
  {
    name: "許庭瑄",
    email: "coach.hsu@fitness.test",
    experience_years: 3,
    description:
      "新生代體態雕塑教練，擅長臀腿線條與上半身訓練，課程搭配影像紀錄追蹤學員進步幅度。",
    image: IMG("1623594675959-02360202d4d6"),
    skills: ["體態雕塑", "重量訓練"],
  },
];

const PLANS = [
  { name: "體驗方案", credit_amount: 1, price: 900 },
  { name: "入門 4 堂方案", credit_amount: 4, price: 3200 },
  { name: "基礎 8 堂方案", credit_amount: 8, price: 6000 },
  { name: "進階 12 堂方案", credit_amount: 12, price: 8400 },
  { name: "標準 16 堂方案", credit_amount: 16, price: 10800 },
  { name: "強化 24 堂方案", credit_amount: 24, price: 15600 },
  { name: "季度 32 堂方案", credit_amount: 32, price: 19800 },
  { name: "半年 48 堂方案", credit_amount: 48, price: 28800 },
  { name: "年度 96 堂方案", credit_amount: 96, price: 52800 },
  { name: "企業團體 120 堂方案", credit_amount: 120, price: 60000 },
];

async function main() {
  await dataSource.initialize();
  console.log("資料庫連線成功");

  const userRepo = dataSource.getRepository("User");
  const coachRepo = dataSource.getRepository("Coach");
  const skillRepo = dataSource.getRepository("Skill");
  const linkRepo = dataSource.getRepository("CoachLinkSkill");
  const planRepo = dataSource.getRepository("CreditPackage");

  // 技能
  const skillMap = {};
  for (const name of SKILLS) {
    let skill = await skillRepo.findOneBy({ name });
    if (!skill) skill = await skillRepo.save({ name });
    skillMap[name] = skill.id;
  }
  console.log(`技能就緒：${Object.keys(skillMap).length} 筆`);

  // 教練
  const password = await bcrypt.hash("Coach1234", 10);
  let coachCreated = 0;
  for (const c of COACHES) {
    if (await userRepo.findOneBy({ email: c.email })) {
      console.log(`跳過（已存在）：${c.name}`);
      continue;
    }
    const user = await userRepo.save({
      name: c.name,
      email: c.email,
      password,
      role: "COACH",
    });
    const coach = await coachRepo.save({
      user_id: user.id,
      experience_years: c.experience_years,
      description: c.description,
      profile_image_url: c.image,
    });
    await linkRepo.save(
      c.skills.map((s) => ({ coach_id: coach.id, skill_id: skillMap[s] })),
    );
    coachCreated += 1;
    console.log(`新增教練：${c.name}（${c.skills.join("、")}）`);
  }

  // 健身方案
  let planCreated = 0;
  for (const p of PLANS) {
    if (await planRepo.findOneBy({ name: p.name })) {
      console.log(`跳過（已存在）：${p.name}`);
      continue;
    }
    await planRepo.save(p);
    planCreated += 1;
    console.log(`新增方案：${p.name}（${p.credit_amount} 堂 / $${p.price}）`);
  }

  console.log(
    `\n完成：教練新增 ${coachCreated} 筆、健身方案新增 ${planCreated} 筆`,
  );
  await dataSource.destroy();
}

main().catch(async (err) => {
  console.error(err);
  try {
    await dataSource.destroy();
  } catch {}
  process.exit(1);
});
