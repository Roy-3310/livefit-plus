<template>
  <div class="bg-primary-900 min-h-screen">
    <!-- 頁首 -->
    <section class="relative overflow-hidden border-b border-primary-700">
      <img src="/coaches-hero.jpg" alt="" class="absolute inset-0 h-full w-full object-cover opacity-30" />
      <div class="absolute inset-0 bg-gradient-to-t from-primary-900 to-primary-900/40"></div>
      <div class="relative max-w-7xl mx-auto px-4 md:px-8 lg:px-16 py-20 md:py-28">
        <p class="font-display text-sm font-semibold tracking-[0.28em] uppercase text-secondary-800 mb-3">
          Coach Team
        </p>
        <h1 class="text-[34px] md:text-5xl font-black leading-[115%] text-primary-0 max-w-2xl">
          專業健身<span class="text-secondary-800 text-glow">教練團隊</span>
        </h1>
        <p class="text-primary-300 mt-4 max-w-xl leading-[175%]">
          我們的教練擁有豐富的經驗與專業知識，能依你的需求量身打造訓練計畫。
        </p>
      </div>
    </section>

    <!-- 教練列表 -->
    <section class="max-w-7xl mx-auto px-4 md:px-8 lg:px-16 py-14 md:py-20">
      <RibbonHeading class="mb-10">選擇你的教練</RibbonHeading>

      <ul v-if="coachList.length" v-reveal="{ stagger: 90, from: 'scale' }" class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <li
          v-for="c in coachList"
          :key="c.coach.id"
          class="group flex flex-col border border-primary-600 bg-primary-800/50 overflow-hidden hover:border-secondary-800 hover:-translate-y-1.5 transition-all duration-300"
        >
          <div class="relative aspect-4/3 overflow-hidden bg-primary-700">
            <img
              :src="c.coach.profile_image_url"
              :alt="c.user.name"
              class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-primary-900/80 to-transparent"></div>
            <span
              class="absolute bottom-3 left-4 font-display text-xs font-semibold tracking-wider text-secondary-500 uppercase"
              >{{ c.coach.experience_years }} yrs exp</span
            >
          </div>
          <div class="p-6 flex flex-col flex-1">
            <p class="text-xl font-black text-primary-0">{{ c.user.name }}</p>
            <div class="flex flex-wrap gap-1.5 mt-3">
              <span
                v-for="s in (c.coach.skills || []).slice(0, 3)"
                :key="s"
                class="px-2 py-0.5 text-xs border border-secondary-800/50 text-secondary-500 rounded-sm"
                >{{ s }}</span
              >
            </div>
            <p class="text-sm text-primary-400 mt-3 leading-[160%] line-clamp-2">
              {{ c.coach.description }}
            </p>
            <button
              @click="router.push(`/coaches/${c.coach.id}`)"
              class="mt-auto pt-5 inline-flex items-center gap-2 text-secondary-800 font-semibold text-sm group-hover:gap-3 transition-all"
            >
              查看教練 <span>→</span>
            </button>
          </div>
        </li>
      </ul>

      <div v-else class="py-24 text-center text-primary-500">載入教練資料中…</div>
    </section>

    <!-- 特色 -->
    <section class="bg-primary-800 py-14 md:py-20">
      <div class="max-w-7xl mx-auto px-4 md:px-8 lg:px-16 grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
        <div v-reveal:left>
          <h2 class="text-3xl md:text-4xl font-black text-primary-0 mb-4">
            選擇最適合你的<span class="text-secondary-800">健身教練</span>
          </h2>
          <p class="text-primary-300 leading-[180%] mb-8">
            每位教練都具備豐富的專業知識與經驗，能依你的需求提供量身訂製的健身計畫。
            無論你是初學者還是進階者，這裡都有適合你的專家。
          </p>
          <ul class="grid sm:grid-cols-2 gap-6">
            <li v-for="f in features" :key="f.title">
              <img :src="f.img" :alt="f.title" class="w-full h-40 object-cover [clip-path:polygon(20px_0,100%_0,calc(100%-20px)_100%,0_100%)]" />
              <h3 class="text-lg font-bold text-primary-0 mt-3 mb-1">{{ f.title }}</h3>
              <p class="text-sm text-primary-400 leading-[160%]">{{ f.desc }}</p>
            </li>
          </ul>
        </div>
        <div v-reveal:right class="[clip-path:polygon(0_0,100%_0,100%_calc(100%-40px),40px_100%,0_calc(100%-40px))]">
          <img src="/service-2.jpg" alt="教練帶領團體訓練" class="w-full h-[420px] object-cover" />
        </div>
      </div>
    </section>

    <!-- 學員評價輪播 -->
    <section class="py-14 md:py-20 bg-primary-900">
      <SectionHeading label="Testimonials" class="mb-10">
        學員<span class="text-secondary-800">真實評價</span>
      </SectionHeading>

      <div
        class="relative max-w-3xl mx-auto px-4"
        @mouseenter="stopCarousel"
        @mouseleave="startCarousel"
      >
        <div class="relative min-h-[320px] border border-primary-600 bg-primary-800/50 rounded-lg overflow-hidden">
          <transition-group name="fade">
            <div
              v-for="(slide, index) in carouselSlides"
              v-show="currentSlide === index"
              :key="index"
              class="absolute inset-0 flex flex-col items-center justify-center text-center px-8 py-10"
            >
              <div class="flex gap-1.5 mb-5">
                <svg v-for="s in 5" :key="s" class="w-7 h-7" viewBox="0 0 24 24" fill="#38bdf8">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              </div>
              <p class="text-lg md:text-xl text-primary-200 italic leading-[170%] max-w-xl">
                「{{ slide.review }}」
              </p>
              <img :src="slide.coachImage" :alt="slide.coachName" class="w-16 h-16 rounded-full object-cover mt-6 mb-3" />
              <h4 class="text-lg font-bold text-primary-0">{{ slide.coachName }}</h4>
              <p class="text-sm text-primary-400">{{ slide.coachDescription }}</p>
            </div>
          </transition-group>
        </div>

        <div class="flex justify-center gap-2 mt-5">
          <button
            v-for="(s, index) in carouselSlides"
            :key="index"
            @click="goToSlide(index)"
            :aria-label="`前往第 ${index + 1} 則`"
            :class="[
              'h-2 rounded-full transition-all',
              currentSlide === index ? 'bg-secondary-800 w-6' : 'bg-primary-600 w-2 hover:bg-primary-500',
            ]"
          />
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="bg-primary-800 py-14 md:py-20 border-t border-primary-700">
      <div class="max-w-3xl mx-auto px-4 text-center" v-reveal>
        <h2 class="text-2xl md:text-3xl font-black text-primary-0 mb-3">還沒找到合適的教練？</h2>
        <p class="text-primary-300 mb-6">立即與客服聯繫，為你精準匹配最合適的專業教練。</p>
        <a
          href="tel:+88622298332"
          class="inline-flex h-12 px-7 items-center border border-secondary-800 text-secondary-800 font-semibold rounded-sm hover:bg-secondary-800 hover:text-primary-900 transition-colors"
          >聯絡客服：(02) 229-8332</a
        >
      </div>
    </section>

    <BackToTop />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import { getCoaches, getCoachDetail } from "../../api/index.js";
import RibbonHeading from "../../components/RibbonHeading.vue";
import SectionHeading from "../../components/SectionHeading.vue";
import BackToTop from "../../components/BackToTop.vue";

const router = useRouter();
const coachList = ref([]);

const features = [
  { title: "專業技能", desc: "每位教練都具備獨特的專業技能，助你達成健身目標。", img: "/service-3.jpg" },
  { title: "實戰經驗", desc: "教練在各類訓練場景累積豐富經驗，實力卓越。", img: "/coach-strip-1.jpg" },
];

const carouselSlides = [
  { review: "這位教練的專業指導讓我在短時間內看到了明顯的進步！", coachImage: "/avatar-2.jpg", coachName: "張大明", coachDescription: "專注重訓技術與肌肉控制的專業導師" },
  { review: "教練非常耐心，每個動作都會仔細指導，讓我重新找回運動的信心。", coachImage: "/avatar-1.jpg", coachName: "李小華", coachDescription: "相信柔軟與力量能共存的靜心實踐家" },
  { review: "跟著教練訓練三個月，體態改善了，精神狀態也變得更好。", coachImage: "/avatar-3.jpg", coachName: "王建國", coachDescription: "專注爆發力與穩定度訓練的運動導師" },
];

const currentSlide = ref(0);
let carouselInterval = null;

function goToSlide(index) {
  currentSlide.value = index;
  stopCarousel();
  startCarousel();
}
function startCarousel() {
  carouselInterval = setInterval(() => {
    currentSlide.value = (currentSlide.value + 1) % carouselSlides.length;
  }, 4500);
}
function stopCarousel() {
  clearInterval(carouselInterval);
  carouselInterval = null;
}

async function loadCoaches() {
  try {
    const { data } = await getCoaches(12, 1);
    if (!data?.length) return;
    const results = await Promise.allSettled(data.map((c) => getCoachDetail(c.id)));
    coachList.value = results
      .filter((r) => r.status === "fulfilled" && r.value?.status === "success")
      .map((r) => r.value.data);
  } catch (error) {
    let msg = error.message;
    if (error.response && Object.hasOwn(error.response, "data")) {
      msg = error.response.data.message;
    }
    throw new Error(`[loadCoaches] error : ${msg}`);
  }
}

onMounted(() => {
  startCarousel();
  loadCoaches();
});
onUnmounted(stopCarousel);
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
