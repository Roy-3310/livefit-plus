<template>
  <div class="bg-primary-900 overflow-hidden">
    <!-- ===== HERO ===== -->
    <section class="relative min-h-[86vh] flex items-center">
      <div class="absolute inset-0 overflow-hidden">
        <img
          src="/hero.jpg"
          alt=""
          class="h-full w-full object-cover object-[70%_center] animate-kenburns"
        />
        <div
          class="absolute inset-0 bg-gradient-to-r from-primary-900 via-primary-900/85 to-primary-900/30"
        ></div>
        <div class="absolute inset-0 bg-grid"></div>
      </div>

      <div class="relative z-10 max-w-7xl mx-auto w-full px-4 md:px-8 2xl:px-0 py-24">
        <div class="max-w-2xl">
          <p
            class="hero-in font-display text-xs md:text-sm font-semibold tracking-[0.32em] uppercase text-secondary-800 mb-5"
            style="--d: 0ms"
          >
            Online Fitness Coaching
          </p>
          <h1
            class="hero-in text-[38px] md:text-[58px] lg:text-[72px] font-black leading-[108%] tracking-tight text-primary-0"
            style="--d: 90ms"
          >
            專業健身教練服務
          </h1>
          <h1
            class="hero-in text-[38px] md:text-[58px] lg:text-[72px] font-black leading-[108%] tracking-tight text-secondary-800 text-glow mb-6"
            style="--d: 180ms"
          >
            助你實現健康與活力
          </h1>
          <p
            class="hero-in text-base md:text-lg font-medium leading-[170%] text-primary-300 mb-9 max-w-xl"
            style="--d: 270ms"
          >
            我們提供多樣化的線上教練課程，無論你是初學者還是健身達人，
            都能找到適合自己的訓練節奏。
          </p>
          <div class="hero-in flex flex-wrap items-center gap-4" style="--d: 360ms">
            <router-link
              to="/coaches"
              class="group inline-flex items-center gap-2 h-13 px-7 py-3.5 bg-secondary-800 text-primary-900 font-bold rounded-sm hover:shadow-glow transition-shadow"
            >
              尋找合適教練
              <span class="transition-transform group-hover:translate-x-1">→</span>
            </router-link>
            <router-link
              to="/fitness-plans"
              class="inline-flex items-center h-13 px-7 py-3.5 border border-primary-500 text-primary-100 font-medium rounded-sm hover:border-secondary-800 hover:text-secondary-800 transition-colors"
            >
              查看健身方案
            </router-link>
          </div>

          <dl class="hero-in mt-14 grid grid-cols-3 gap-6 max-w-md" style="--d: 450ms">
            <div v-for="s in heroStats" :key="s.label">
              <dt class="font-display text-3xl md:text-4xl font-bold text-primary-0">
                {{ s.value }}
              </dt>
              <dd class="text-xs md:text-sm text-primary-400 mt-1">{{ s.label }}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div
        class="absolute bottom-6 left-1/2 -translate-x-1/2 text-primary-400 animate-bounce"
        aria-hidden="true"
      >
        <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 5v14M6 13l6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </div>
    </section>

    <!-- ===== FITNESS CLASS ===== -->
    <section class="relative py-14 md:py-20 bg-primary-900">
      <FloatDecor />
      <div class="relative max-w-7xl mx-auto px-4 md:px-8 2xl:px-0">
        <SectionHeading label="Fitness Class" class="mb-10 md:mb-14">
          探索我們的<span class="text-secondary-800">線上健身課程</span>
          <template #desc>
            多樣化的訓練內容，適合各種需求與目標。無論你是初學者還是資深健身者，
            都能找到最合適的課程。
          </template>
        </SectionHeading>

        <ul
          v-reveal="{ stagger: 120, from: 'scale' }"
          class="grid gap-5 md:grid-cols-3"
        >
          <li
            v-for="c in classes"
            :key="c.title"
            class="group relative h-[340px] overflow-hidden [clip-path:polygon(28px_0,100%_0,calc(100%-28px)_100%,0_100%)]"
          >
            <img
              :src="c.img"
              :alt="c.title"
              class="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div
              class="absolute inset-0 bg-gradient-to-t from-primary-900 via-primary-900/40 to-transparent transition-opacity duration-500 group-hover:from-secondary-700/80 group-hover:via-primary-900/50"
            ></div>
            <div class="absolute inset-0 p-6 flex flex-col justify-end">
              <span
                class="font-display text-xs font-semibold tracking-[0.2em] text-secondary-500 uppercase mb-2 group-hover:text-primary-0 transition-colors"
                >0{{ c.n }}</span
              >
              <h3 class="text-2xl font-black text-primary-0">{{ c.title }}</h3>
              <p
                class="text-sm text-primary-200 leading-[160%] max-h-0 opacity-0 overflow-hidden transition-all duration-500 group-hover:max-h-24 group-hover:opacity-100 group-hover:mt-2"
              >
                {{ c.desc }}
              </p>
            </div>
          </li>
        </ul>
      </div>
    </section>

    <!-- ===== ADVANTAGE ===== -->
    <section class="py-14 md:py-20 bg-primary-800">
      <div class="max-w-7xl mx-auto px-4 md:px-8 2xl:px-0">
        <div class="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div
            v-reveal:left
            class="w-full lg:w-[46%] shrink-0 [clip-path:polygon(0_0,100%_0,100%_calc(100%-40px),40px_100%,0_calc(100%-40px))]"
          >
            <img src="/about.jpg" alt="訓練中的健身者" class="w-full h-[440px] object-cover" />
          </div>
          <div v-reveal:right class="flex-1">
            <p
              class="font-display text-sm font-semibold tracking-[0.28em] uppercase text-secondary-800 mb-3"
            >
              Advantage
            </p>
            <h2 class="text-[32px] md:text-[42px] font-black leading-[118%]">
              <span class="text-secondary-800">體驗線上健身</span>
              <span class="text-primary-0">的全新方式</span>
            </h2>
            <div class="h-1 w-24 bg-gradient-to-r from-secondary-800 to-transparent my-5"></div>
            <p class="text-base md:text-lg text-primary-300 leading-[175%] mb-8">
              線上教練課程提供靈活的時間安排，讓你隨時隨地都能訓練。
              專業教練依你的需求提供個人化指導，陪你穩定達成健身目標。
            </p>
            <ul class="grid sm:grid-cols-2 gap-4 mb-8">
              <li
                v-for="p in advantages"
                :key="p"
                class="flex items-center gap-3 text-primary-200"
              >
                <span
                  class="h-6 w-6 shrink-0 grid place-items-center bg-secondary-800/15 text-secondary-800 [clip-path:polygon(50%_0,100%_50%,50%_100%,0_50%)]"
                >
                  <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                    <path d="M5 13l4 4L19 7" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </span>
                {{ p }}
              </li>
            </ul>
            <router-link
              to="/signup"
              class="inline-flex items-center gap-2 h-12 px-6 border border-primary-500 text-primary-0 font-medium rounded-sm hover:border-secondary-800 hover:text-secondary-800 transition-colors"
            >
              立即註冊
            </router-link>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== HOW IT WORKS ===== -->
    <section class="py-14 md:py-20 bg-primary-900">
      <div class="max-w-7xl mx-auto px-4 md:px-8 2xl:px-0">
        <SectionHeading label="How It Works" class="mb-10 md:mb-14">
          輕鬆上手，享受<span class="text-secondary-800">健身之旅</span>
          <template #desc>
            簡單易用的介面，讓你快速找到適合的教練與課程。
          </template>
        </SectionHeading>

        <ol v-reveal="{ stagger: 160 }" class="grid md:grid-cols-3 gap-8 md:gap-4 relative">
          <li
            v-for="step in steps"
            :key="step.n"
            class="relative flex flex-col items-center text-center px-4"
          >
            <div class="relative mb-6">
              <span
                class="font-display text-[64px] font-bold leading-none text-primary-700"
                >{{ step.n }}</span
              >
              <img
                :src="step.icon"
                :alt="`步驟 ${step.n}`"
                class="absolute inset-0 m-auto w-10 h-10"
              />
            </div>
            <span
              class="inline-block px-3 py-0.5 rounded-full bg-secondary-800 text-primary-900 font-display text-xs font-semibold tracking-wider mb-3"
              >STEP {{ step.n }}</span
            >
            <h3 class="text-xl font-black text-primary-0 mb-2">{{ step.title }}</h3>
            <p class="text-sm text-primary-400 leading-[165%]">{{ step.desc }}</p>
          </li>
        </ol>
      </div>
    </section>

    <!-- ===== SERVICES ===== -->
    <section class="relative py-14 md:py-20 bg-primary-800">
      <div class="relative max-w-7xl mx-auto px-4 md:px-8 2xl:px-0">
        <RibbonHeading class="mb-10 md:mb-14">線上健身服務</RibbonHeading>
        <ul class="flex flex-col gap-10 md:gap-14">
          <li
            v-for="(s, i) in services"
            :key="s.title"
            v-reveal
            :class="[
              'flex flex-col md:flex-row items-center gap-8 md:gap-12',
              i % 2 === 1 && 'md:flex-row-reverse',
            ]"
          >
            <div
              class="w-full md:w-1/2 [clip-path:polygon(0_0,100%_0,calc(100%-36px)_100%,0_100%)]"
              :class="i % 2 === 1 && 'md:[clip-path:polygon(36px_0,100%_0,100%_100%,0_100%)]'"
            >
              <img :src="s.img" :alt="s.title" class="w-full h-[300px] md:h-[360px] object-cover" />
            </div>
            <div class="flex-1">
              <span class="font-display text-secondary-800 text-sm font-semibold">0{{ i + 1 }} —</span>
              <h3 class="text-2xl md:text-3xl font-black text-primary-0 mt-1 mb-3">{{ s.title }}</h3>
              <div class="h-1 w-20 bg-gradient-to-r from-secondary-800 to-transparent mb-4"></div>
              <p class="text-base text-primary-300 leading-[175%]">{{ s.desc }}</p>
            </div>
          </li>
        </ul>
      </div>
    </section>

    <!-- ===== MISSION ===== -->
    <section class="bg-primary-900">
      <div
        class="relative mx-auto px-4 md:px-8 2xl:px-0 bg-primary-800 py-14 md:py-20 [clip-path:polygon(0_72px,100%_0,100%_calc(100%-72px),0_100%)]"
      >
        <div class="absolute inset-0 bg-grid"></div>
        <div v-reveal class="relative text-center max-w-3xl mx-auto">
          <p
            class="font-display text-sm font-semibold tracking-[0.28em] uppercase text-secondary-800 mb-3"
          >
            Mission
          </p>
          <h2 class="text-[28px] md:text-[40px] font-black leading-[125%] mb-4">
            <span class="text-primary-0">我們的使命：</span>
            <span class="text-secondary-800 text-glow">推動健康生活方式</span>
          </h2>
          <p class="text-sm md:text-base text-primary-300 leading-[175%]">
            致力於提供高品質的線上健身教學，幫助每位學員達成目標。
            透過專業的教練團隊，確保每堂課都充滿活力與成效。
          </p>
          <div class="mt-10 flex justify-center gap-4">
            <router-link
              to="/fitness-plans"
              class="h-12 px-6 inline-flex items-center border border-primary-500 text-primary-200 font-medium rounded-sm hover:border-secondary-800 hover:text-secondary-800 transition-colors"
              >瞭解更多</router-link
            >
            <router-link
              to="/signup"
              class="h-12 px-6 inline-flex items-center bg-secondary-800 text-primary-900 font-bold rounded-sm hover:shadow-glow transition-shadow"
              >前往報名</router-link
            >
          </div>
        </div>
      </div>
    </section>

    <!-- ===== TESTIMONIALS ===== -->
    <section class="py-14 md:py-20 bg-primary-900">
      <div class="max-w-7xl mx-auto px-4 md:px-8 2xl:px-0">
        <div v-reveal class="text-center mb-12">
          <div class="flex justify-center gap-1.5 mb-5">
            <Star v-for="i in 5" :key="i" class="w-7 h-7" />
          </div>
          <p class="text-xl md:text-2xl font-bold text-primary-0 leading-[150%] max-w-2xl mx-auto">
            「這個健身平台讓我找到了理想的教練，課程內容非常豐富～我很喜歡！」
          </p>
        </div>

        <ul v-reveal="{ stagger: 110 }" class="grid md:grid-cols-3 gap-6">
          <li
            v-for="t in testimonials"
            :key="t.name"
            class="flex gap-5 p-6 rounded-lg border border-primary-600 bg-primary-800/60 hover:border-secondary-800 hover:-translate-y-1.5 transition-all duration-300"
          >
            <img :src="t.avatar" :alt="t.name" class="w-16 h-16 rounded-sm object-cover shrink-0" />
            <div>
              <div class="flex gap-0.5 mb-1">
                <Star v-for="i in 5" :key="i" class="w-4 h-4" />
              </div>
              <h3 class="text-lg font-black text-primary-0 mb-1">{{ t.name }}</h3>
              <p class="text-sm text-primary-400 leading-[160%]">{{ t.text }}</p>
            </div>
          </li>
        </ul>
      </div>
    </section>

    <!-- ===== COACH TEAM MARQUEE ===== -->
    <section class="py-14 md:py-20 bg-primary-800 overflow-hidden">
      <SectionHeading label="Coach Team" class="mb-12 px-4">
        我們的<span class="text-secondary-800">團隊</span>
        <template #desc>專業的健身教練，陪你達成目標</template>
      </SectionHeading>

      <div ref="marqueeEl" class="marquee group relative overflow-hidden">
        <div class="pointer-events-none absolute inset-y-0 left-0 w-16 md:w-28 z-10 bg-gradient-to-r from-primary-800 to-transparent"></div>
        <div class="pointer-events-none absolute inset-y-0 right-0 w-16 md:w-28 z-10 bg-gradient-to-l from-primary-800 to-transparent"></div>
        <ul
          class="marquee-track flex gap-5"
          :style="{ animationPlayState: marqueeInView ? 'running' : 'paused' }"
        >
          <li
            v-for="(m, i) in marqueeLoop"
            :key="`${m.key}-${i}`"
            class="w-[240px] h-[330px] shrink-0"
            :aria-hidden="i >= marqueeItems.length"
          >
            <router-link
              :to="m.id ? `/coaches/${m.id}` : '/coaches'"
              class="relative block w-full h-full [clip-path:polygon(34px_0,100%_0,calc(100%-34px)_100%,0_100%)]"
            >
              <img :src="m.img" :alt="m.label" class="w-full h-full object-cover" />
              <div class="absolute inset-0 bg-gradient-to-t from-primary-900/92 via-primary-900/20 to-transparent"></div>
              <div class="absolute bottom-5 left-6 right-4">
                <span
                  v-if="m.tag"
                  class="block font-display text-[11px] font-semibold tracking-[0.2em] uppercase text-secondary-500 mb-0.5"
                  >{{ m.tag }}</span
                >
                <span class="block text-xl font-black text-primary-0 truncate">{{ m.label }}</span>
              </div>
            </router-link>
          </li>
        </ul>
      </div>

      <div class="text-center mt-12 px-4">
        <p class="text-lg font-black text-primary-0 mb-4">前往觀看你有興趣的教練</p>
        <router-link
          to="/coaches"
          class="inline-flex h-12 px-7 items-center bg-secondary-800 text-primary-900 font-bold rounded-sm hover:shadow-glow transition-shadow"
          >前往了解</router-link
        >
      </div>
    </section>

    <!-- ===== COURSE PLAN ===== -->
    <section class="py-14 md:py-20 bg-primary-900">
      <div class="max-w-7xl mx-auto px-4 md:px-8 2xl:px-0">
        <SectionHeading label="Course Plan" class="mb-10 md:mb-14">
          選擇適合<span class="text-secondary-800">你的方案</span>
          <template #desc>我們提供多種課程方案以滿足不同需求</template>
        </SectionHeading>

        <ul v-reveal="{ stagger: 120 }" class="flex flex-col lg:flex-row justify-center items-stretch gap-5">
          <li
            v-for="(plan, i) in plans"
            :key="plan.title"
            :class="[
              'w-full max-w-[340px] mx-auto lg:mx-0 p-8 flex flex-col rounded-lg transition-all duration-300 hover:-translate-y-2',
              plan.featured
                ? 'border-2 border-secondary-800 bg-primary-800 lg:-mt-4 lg:mb-4 shadow-glow'
                : 'border border-primary-600 bg-primary-800/50 hover:border-secondary-700',
            ]"
          >
            <span
              v-if="plan.featured"
              class="self-start mb-4 px-3 py-0.5 rounded-full bg-secondary-800 text-primary-900 font-display text-xs font-semibold shadow-glow"
              >最受歡迎</span
            >
            <h3 class="text-xl font-black text-primary-0 mb-3">{{ plan.title }}</h3>
            <div class="pb-5 mb-5 border-b border-primary-600">
              <span class="font-display text-[38px] font-bold text-secondary-800">NT$ {{ plan.price }}</span>
              <span class="text-sm text-primary-400"> / 起</span>
            </div>
            <ul class="flex flex-col gap-2.5 grow mb-6">
              <li v-for="f in plan.features" :key="f" class="flex items-start gap-2 text-sm text-primary-200">
                <svg class="w-5 h-5 shrink-0 text-secondary-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <path d="M5 13l4 4L19 7" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                {{ f }}
              </li>
            </ul>
            <router-link
              to="/fitness-plans"
              :class="[
                'h-12 rounded-sm inline-flex items-center justify-center font-medium transition-all',
                plan.featured
                  ? 'bg-secondary-800 text-primary-900 font-bold hover:shadow-glow'
                  : 'border border-primary-500 text-primary-200 hover:border-secondary-800 hover:text-secondary-800',
              ]"
              >手刀購買</router-link
            >
          </li>
        </ul>
      </div>
    </section>

    <!-- ===== CTA ===== -->
    <section class="relative py-24 md:py-32 flex items-center justify-center overflow-hidden">
      <img src="/cta-gym.jpg" alt="" class="absolute inset-0 w-full h-full object-cover" />
      <div class="absolute inset-0 bg-primary-900/80"></div>
      <div class="absolute inset-0 bg-grid"></div>
      <div v-reveal class="relative z-10 text-center px-4 max-w-2xl">
        <h2 class="text-[28px] md:text-[42px] font-black text-primary-0 mb-4">
          立即註冊，開始<span class="text-secondary-800 text-glow">健身之旅</span>
        </h2>
        <p class="text-sm md:text-base text-primary-300 leading-[175%] mb-8">
          加入我們，獲取專業的健身指導和個人化的課程安排，讓你的訓練更有效。
        </p>
        <div class="flex justify-center gap-4">
          <a
            href="tel:+88622298332"
            class="h-12 px-6 inline-flex items-center border border-primary-400 text-primary-100 font-medium rounded-sm hover:border-secondary-800 hover:text-secondary-800 transition-colors"
            >聯絡客服</a
          >
          <router-link
            to="/signup"
            class="h-12 px-6 inline-flex items-center bg-secondary-800 text-primary-900 font-bold rounded-sm hover:shadow-glow transition-shadow"
            >立即註冊</router-link
          >
        </div>
      </div>
    </section>

    <BackToTop />
  </div>
</template>

<script setup>
import { h, ref, computed, onMounted } from "vue";
import SectionHeading from "../../components/SectionHeading.vue";
import RibbonHeading from "../../components/RibbonHeading.vue";
import FloatDecor from "../../components/FloatDecor.vue";
import BackToTop from "../../components/BackToTop.vue";
import { getCoaches, getCoachDetail } from "../../api/index.js";
import { useInView } from "../../composables/useInView.js";

const { target: marqueeEl, inView: marqueeInView } = useInView();

// 小型星星元件
const Star = (props) =>
  h(
    "svg",
    { class: props.class, viewBox: "0 0 24 24", fill: "#38bdf8" },
    [h("path", { d: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" })],
  );

const heroStats = [
  { value: "10+", label: "專業教練" },
  { value: "24/7", label: "彈性預約" },
  { value: "98%", label: "學員滿意" },
];

const classes = [
  { n: 1, title: "專業教練指導", desc: "教練具備專業知識，能提供個人化的訓練指導。", img: "/feature-1.jpg" },
  { n: 2, title: "靈活的課程安排", desc: "你可以依自己的時間選擇課程，靈活又方便。", img: "/feature-2.jpg" },
  { n: 3, title: "社群互動", desc: "與其他學員交流分享，一起進步成長。", img: "/feature-3.jpg" },
];

const advantages = ["彈性時間安排", "個人化課表", "科學化追蹤", "線上即時互動"];

const steps = [
  { n: 1, title: "註冊帳號，開始計畫", desc: "只需幾個步驟即可註冊並開始使用。", icon: "/group.svg" },
  { n: 2, title: "選擇適合你的教練", desc: "瀏覽教練資料，依專長找到最適合的專家。", icon: "/dumbbel.svg" },
  { n: 3, title: "輕鬆預約，隨時隨地", desc: "使用你的可用堂數，一鍵輕鬆預約課程。", icon: "/group.svg" },
];

const services = [
  { title: "個性化的教練配對", desc: "透過 AI 輔助與人工篩選，為你配對最契合的專業教練，讓溝通無障礙。", img: "/service-1.jpg" },
  { title: "靈活的課程安排", desc: "打破時間與地點的限制，依照你的生活節奏安排訓練，不錯過任何一次進步。", img: "/service-2.jpg" },
  { title: "專業的健身知識分享", desc: "除了訓練，更提供科學化的飲食與恢復知識，透過部落格獲取最新資訊。", img: "/service-3.jpg" },
];

const testimonials = [
  { name: "Jenny", text: "教練有專業知識，能提供個性化的指導。", avatar: "/avatar-1.jpg" },
  { name: "Yuma", text: "課程安排很彈性，教練會根據我的進度調整訓練。", avatar: "/avatar-2.jpg" },
  { name: "Herry", text: "教練很有耐心且專業，讓我在訓練中充滿動力。", avatar: "/avatar-3.jpg" },
];

// 後備：抓不到教練資料時，用訓練情境照撐版面
const fallbackStrip = [
  { key: "f1", label: "力量", img: "/coach-strip-1.jpg" },
  { key: "f2", label: "節奏", img: "/coach-strip-2.jpg" },
  { key: "f3", label: "專注", img: "/coach-strip-3.jpg" },
  { key: "f4", label: "團隊", img: "/coach-strip-4.jpg" },
  { key: "f5", label: "恢復", img: "/coach-strip-5.jpg" },
  { key: "f6", label: "突破", img: "/coach-strip-6.jpg" },
];

const coaches = ref([]);

// 跑馬燈實際內容：優先用後端教練，否則用後備照
const marqueeItems = computed(() => {
  if (coaches.value.length) {
    return coaches.value.map((c, i) => ({
      key: c.id,
      id: c.id,
      label: c.name,
      tag: c.skill || "專業教練",
      img: c.image || fallbackStrip[i % fallbackStrip.length].img,
    }));
  }
  return fallbackStrip;
});

// 取前 5 位，複製一次 → translateX(-50%) 無縫（元素寬度控制在合理範圍）
const marqueeLoop = computed(() => {
  let base = marqueeItems.value.slice(0, 5);
  while (base.length && base.length < 5) base = [...base, ...base].slice(0, 5);
  return [...base, ...base];
});

async function loadCoaches() {
  try {
    const { data } = await getCoaches(10, 1);
    if (!data?.length) return;
    const details = await Promise.allSettled(
      data.map((c) => getCoachDetail(c.id)),
    );
    coaches.value = details
      .filter((d) => d.status === "fulfilled" && d.value?.status === "success")
      .map((d) => {
        const { user, coach } = d.value.data;
        return {
          id: coach.id,
          name: user.name,
          image: coach.profile_image_url,
          skill: coach.skills?.[0] || "",
        };
      });
  } catch {
    /* 靜默失敗，用後備照 */
  }
}

onMounted(loadCoaches);

const plans = [
  { title: "輕便方案", price: "1,400", features: ["包含 7 堂課", "每堂 50 分鐘", "適合體驗入門"], featured: false },
  { title: "超值方案", price: "2,520", features: ["包含 21 堂課", "每堂 50 分鐘", "贈飲食評估一次"], featured: true },
  { title: "豪華方案", price: "4,800", features: ["包含 48 堂課", "每堂 50 分鐘", "專屬計畫與營養指導"], featured: false },
];
</script>

<style scoped>
.hero-in {
  opacity: 0;
  transform: translateY(20px);
  animation: hero-in 0.7s cubic-bezier(0.22, 0.68, 0.14, 1) forwards;
  animation-delay: var(--d, 0ms);
}
.marquee-track {
  width: max-content;
  will-change: transform;
  animation: marquee 32s linear infinite;
}
.marquee:hover .marquee-track {
  animation-play-state: paused;
}
@media (prefers-reduced-motion: reduce) {
  .marquee-track {
    animation: none;
    will-change: auto;
    flex-wrap: wrap;
    justify-content: center;
  }
}
@keyframes hero-in {
  to {
    opacity: 1;
    transform: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .hero-in {
    opacity: 1;
    transform: none;
    animation: none;
  }
}
.h-13 {
  height: 3.25rem;
}
</style>
