import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { api } from "./backendApi.js";

// 公開工具：教練 / 課程 / 方案 / 技能。訪客與會員都可用。
const MAX_COACH_LOOKUPS = 30;

const listSkills = tool(
  async () => {
    const skills = await api("/coaches/skill");
    return JSON.stringify({ skills: (skills || []).map((s) => s.name) });
  },
  {
    name: "list_skills",
    description: "取得平台所有教練專長 / 課程類別的清單。",
    schema: z.object({}),
  },
);

const listCoaches = tool(
  async () => {
    const coaches = await api("/coaches?per=100&page=1");
    return JSON.stringify({ count: coaches.length, coaches });
  },
  {
    name: "list_coaches",
    description:
      "取得所有教練的清單（id 與姓名）。需要單一教練細節時改用 get_coach_detail。",
    schema: z.object({}),
  },
);

const findCoachesBySkill = tool(
  async ({ skill_name }) => {
    const list = await api("/coaches?per=100&page=1");
    const targets = list.slice(0, MAX_COACH_LOOKUPS);
    const details = await Promise.all(
      targets.map((c) => api(`/coaches/${c.id}`).catch(() => null)),
    );
    const kw = String(skill_name || "").trim();
    const matched = details
      .filter(Boolean)
      .filter((d) =>
        (d.coach.skills || []).some((s) => s.includes(kw) || kw.includes(s)),
      )
      .map((d) => ({
        id: d.coach.id,
        name: d.user.name,
        experience_years: d.coach.experience_years,
        skills: d.coach.skills,
        description: d.coach.description,
      }));
    return JSON.stringify({ skill: kw, count: matched.length, coaches: matched });
  },
  {
    name: "find_coaches_by_skill",
    description:
      "依專長找教練，回傳符合的教練及其專長、年資、簡介。例：問「哪些教練專長是瑜伽」時使用。",
    schema: z.object({
      skill_name: z
        .string()
        .describe("專長名稱，例如「瑜伽」「重量訓練」「拳擊有氧」"),
    }),
  },
);

const getCoachDetail = tool(
  async ({ coach_name }) => {
    const list = await api("/coaches?per=100&page=1");
    const hit =
      list.find((c) => c.name === coach_name) ||
      list.find((c) => c.name.includes(coach_name));
    if (!hit) return JSON.stringify({ error: `找不到教練「${coach_name}」` });
    const d = await api(`/coaches/${hit.id}`);
    return JSON.stringify({
      id: d.coach.id,
      name: d.user.name,
      experience_years: d.coach.experience_years,
      description: d.coach.description,
      skills: d.coach.skills,
    });
  },
  {
    name: "get_coach_detail",
    description: "依教練姓名查該教練的年資、簡介與專長。",
    schema: z.object({ coach_name: z.string().describe("教練姓名") }),
  },
);

const listCreditPackages = tool(
  async () => {
    const packages = await api("/credit-package");
    return JSON.stringify({ packages });
  },
  {
    name: "list_credit_packages",
    description:
      "取得所有堂數方案（名稱、堂數、價格）。會員問「有哪些方案」「方案多少錢」時使用。",
    schema: z.object({}),
  },
);

const listOngoingCourses = tool(
  async () => {
    const courses = await api("/courses");
    return JSON.stringify({ count: courses.length, courses });
  },
  {
    name: "list_ongoing_courses",
    description:
      "取得目前進行中、可報名的課程清單（課名、教練、專長、時間）。",
    schema: z.object({}),
  },
);

export const publicTools = [
  listSkills,
  listCoaches,
  findCoachesBySkill,
  getCoachDetail,
  listCreditPackages,
  listOngoingCourses,
];
