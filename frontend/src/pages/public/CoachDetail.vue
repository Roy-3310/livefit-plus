<template>
  <div class="bg-primary-900 min-h-screen">
    <!-- 錯誤狀態 -->
    <div
      v-if="errorMessage"
      class="flex items-center justify-center px-4"
      :style="{ minHeight: contentHeight || '60vh' }"
    >
      <div class="border border-red-400 bg-red-500/10 text-red-400 px-6 py-4 rounded-sm text-xl">
        {{ errorMessage }}
      </div>
    </div>

    <template v-if="!errorMessage">
      <!-- 教練資訊 -->
      <section class="relative overflow-hidden border-b border-primary-700">
        <img src="/detail-1.jpg" alt="" class="absolute inset-0 h-full w-full object-cover opacity-20" />
        <div class="absolute inset-0 bg-gradient-to-t from-primary-900 to-primary-900/50"></div>
        <div class="relative max-w-6xl mx-auto px-4 md:px-8 py-16 md:py-20">
          <div class="flex flex-col md:flex-row gap-8 md:gap-12 items-center md:items-start">
            <div
              v-reveal:left
              class="shrink-0 [clip-path:polygon(24px_0,100%_0,calc(100%-24px)_100%,0_100%)]"
            >
              <img
                :src="coachDetail.coach.profile_image_url"
                :alt="coachDetail.user.name"
                class="w-44 h-52 md:w-52 md:h-64 object-cover"
              />
            </div>

            <div v-reveal:right class="flex-1 text-center md:text-left">
              <p class="font-display text-sm font-semibold tracking-[0.24em] uppercase text-secondary-800 mb-2">
                Coach Profile
              </p>
              <h1 class="text-4xl md:text-5xl font-black text-primary-0">{{ coachDetail.user.name }}</h1>
              <p class="text-primary-300 mt-2 mb-6">
                教練經驗
                <span class="font-display text-secondary-800 text-xl font-bold">{{ coachDetail.coach.experience_years }}</span>
                年
              </p>

              <h2 class="text-lg font-bold text-primary-0 mb-3">擅長領域</h2>
              <ul class="flex flex-wrap gap-2.5 justify-center md:justify-start mb-8">
                <li
                  v-for="(skill, i) in coachDetail.coach.skills"
                  :key="skill"
                  class="skill-chip px-4 py-1.5 font-medium rounded-sm text-sm border border-secondary-800 text-secondary-800"
                  :style="{ '--i': i }"
                >
                  {{ skill }}
                </li>
              </ul>

              <h2 class="text-lg font-bold text-primary-0 mb-2">關於 {{ coachDetail.user.name }} 教練</h2>
              <p class="text-primary-300 leading-[180%] max-w-2xl">{{ coachDetail.coach.description }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- 最近開課 -->
      <section class="max-w-6xl mx-auto px-4 md:px-8 py-14 md:py-20">
        <RibbonHeading class="mb-10">最近開課</RibbonHeading>

        <ul
          v-if="coachCourseList.length"
          v-reveal="{ stagger: 100 }"
          class="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          <li
            v-for="course in coachCourseList"
            :key="course.id"
            class="flex flex-col border border-primary-600 bg-primary-800/50 p-6 hover:border-secondary-800 hover:-translate-y-1 transition-all duration-300"
          >
            <div class="flex items-start justify-between gap-3 mb-3">
              <h3 class="text-xl font-black text-primary-0 flex-1">{{ course.name }}</h3>
              <span class="shrink-0 px-2.5 py-0.5 text-xs font-semibold rounded-sm bg-secondary-800/15 text-secondary-800">
                {{ course.skill_name }}
              </span>
            </div>
            <p class="text-sm text-primary-400 leading-[160%] line-clamp-2 mb-4">{{ course.description }}</p>

            <div class="space-y-2 text-sm text-primary-300 mb-5">
              <div class="flex items-center gap-2">
                <svg class="w-4 h-4 text-secondary-800 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {{ formatCourseDateTime(course.start_at, course.end_at) }}
              </div>
              <div class="flex items-center gap-2">
                <svg class="w-4 h-4 text-secondary-800 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                名額 {{ course.max_participants }} 人
              </div>
            </div>

            <button
              @click="openConfirmWhetherToRegisterModal(course.coach_name, course.name, course.id)"
              class="mt-auto h-11 bg-secondary-800 text-primary-900 font-bold rounded-sm hover:shadow-glow transition-shadow"
            >
              立即報名
            </button>
          </li>
        </ul>

        <p v-else class="text-primary-500 py-12">目前沒有開課中的課程。</p>
      </section>
    </template>

    <ConfirmWhetherToRegisterModal
      v-if="confirmWhetherToRegisterModal"
      :coach_name="confirmWhetherToRegisterInfo.coach_name"
      :name="confirmWhetherToRegisterInfo.name"
      :id="confirmWhetherToRegisterInfo.id"
      @closeConfirmWhetherToRegisterModal="closeConfirmWhetherToRegisterModal"
      @confirmRegistration="confirmRegistration"
    />
    <RedirectModal
      v-if="redirectModal"
      :message="redirectInfo.message"
      :button-text="redirectInfo.button_text"
      :button-link="redirectInfo.button_link"
      @closeRedirectModal="closeRedirectModal"
    />
    <BackToTop />
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import { getCoachDetail, getCoachCourses, postCourse } from "../../api/index.js";
import { formatCourseDateTime } from "../../utils/formatDateTime.js";
import ConfirmWhetherToRegisterModal from "../../components/ConfirmWhetherToRegisterModal.vue";
import RedirectModal from "../../components/RedirectModal.vue";
import RibbonHeading from "../../components/RibbonHeading.vue";
import BackToTop from "../../components/BackToTop.vue";

const route = useRoute();

const errorMessage = ref("");
const contentHeight = ref("");
const coachDetail = ref({ user: {}, coach: {} });
const coachCourseList = ref([]);
const redirectModal = ref(false);
const redirectInfo = ref({});
const confirmWhetherToRegisterModal = ref(false);
const confirmWhetherToRegisterInfo = ref({});

const redirectModalTable = {
  success: () => openRedirectModal("報名成功！", "前往課程儀表板", "/user/dashboard"),
  已經報名過此課程: () => openRedirectModal("您已報名過此課程！", "前往課程儀表板", "/user/dashboard"),
  已無可使用堂數: () => openRedirectModal("您購買堂數不足請先續約健身方案", "前往健身方案", "/fitness-plans"),
  "已達最大參加人數，無法參加": () => openRedirectModal("已達最大參加人數，無法參加", "前往尋找教練", "/coaches"),
  請先登入: () => openRedirectModal("您尚未登入，請先登入以繼續操作。", "前往登入頁面", "/login"),
};

function openRedirectModal(message, button_text, button_link) {
  redirectInfo.value = { message, button_text, button_link };
  redirectModal.value = true;
}
function closeRedirectModal() {
  redirectModal.value = false;
}
function openConfirmWhetherToRegisterModal(coach_name, name, id) {
  confirmWhetherToRegisterInfo.value = { coach_name, name, id };
  confirmWhetherToRegisterModal.value = true;
}
function closeConfirmWhetherToRegisterModal() {
  confirmWhetherToRegisterModal.value = false;
}

async function confirmRegistration(id) {
  try {
    const { status } = await postCourse(id);
    if (status === "success") redirectModalTable[status]();
  } catch (error) {
    let msg = error.message;
    if (Object.hasOwn(error.response, "data")) {
      const { status, message } = error.response.data;
      msg = message;
      if (status === "failed" && Object.hasOwn(redirectModalTable, message)) {
        redirectModalTable[message]();
        return;
      }
    }
    throw new Error(`[confirmRegistration] error : ${msg}`);
  }
}

const getCoachId = () => route.params.coachId;

async function getCoachInfo() {
  try {
    const { data } = await getCoachDetail(getCoachId());
    coachDetail.value = data;
  } catch (error) {
    let msg = error.message;
    if (Object.hasOwn(error.response, "data")) {
      const { status, message } = error.response.data;
      msg = message;
      if (status === "failed") {
        errorMessage.value = message;
        calculateContentHeight();
        return;
      }
    }
    throw new Error(`[getCoachInfo] error : ${msg}`);
  }
}

async function getCoachCourseList() {
  try {
    const { data } = await getCoachCourses(getCoachId());
    coachCourseList.value = data;
  } catch (error) {
    let msg = error.message;
    if (Object.hasOwn(error.response, "data")) msg = error.response.data.message;
    throw new Error(`[getCoachCourseList] error : ${msg}`);
  }
}

function calculateContentHeight() {
  const header = document.querySelector("header");
  const footer = document.querySelector("footer");
  const headerHeight = header ? header.offsetHeight : 0;
  const footerHeight = footer ? footer.offsetHeight : 0;
  contentHeight.value = `${window.innerHeight - headerHeight - footerHeight}px`;
}

onMounted(() => {
  getCoachInfo();
  getCoachCourseList();
});
</script>

<style scoped>
.skill-chip {
  opacity: 0;
  transform: translateY(8px) scale(0.9);
  animation: chip-in 0.4s cubic-bezier(0.22, 0.68, 0.14, 1) forwards;
  animation-delay: calc(var(--i) * 70ms + 200ms);
}
@keyframes chip-in {
  to {
    opacity: 1;
    transform: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .skill-chip {
    opacity: 1;
    transform: none;
    animation: none;
  }
}
</style>
