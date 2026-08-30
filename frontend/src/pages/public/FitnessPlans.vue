<template>
  <div class="bg-primary-900 min-h-screen">
    <section class="relative overflow-hidden border-b border-primary-700">
      <img src="/service-3.jpg" alt="" class="absolute inset-0 h-full w-full object-cover opacity-25" />
      <div class="absolute inset-0 bg-gradient-to-t from-primary-900 to-primary-900/40"></div>
      <div class="relative max-w-7xl mx-auto px-4 md:px-8 lg:px-16 py-20 md:py-28">
        <p class="font-display text-sm font-semibold tracking-[0.28em] uppercase text-secondary-800 mb-3">
          Course Plan
        </p>
        <h1 class="text-[34px] md:text-5xl font-black leading-[115%] text-primary-0 max-w-2xl">
          選擇適合<span class="text-secondary-800 text-glow">你的方案</span>
        </h1>
        <p class="text-primary-300 mt-4 max-w-xl leading-[175%]">
          我們提供多種靈活的價格方案。無論是短期課程還是長期計畫，
          你都能找到最適合自己的選擇。
        </p>
      </div>
    </section>

    <section class="max-w-7xl mx-auto px-4 md:px-8 lg:px-16 py-14 md:py-20">
      <SectionHeading label="Pricing" class="mb-12">
        選擇最適合你的<span class="text-secondary-800">健身課程方案</span>
      </SectionHeading>

      <ul
        v-if="processedCreditPackageList.length"
        v-reveal="{ stagger: 90, from: 'scale' }"
        class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        <li
          v-for="(item, i) in processedCreditPackageList"
          :key="item.id"
          :class="[
            'flex flex-col p-8 transition-all duration-300 hover:-translate-y-2',
            i === 1
              ? 'border-2 border-secondary-800 bg-primary-800 shadow-glow'
              : 'border border-primary-600 bg-primary-800/40 hover:border-secondary-700',
          ]"
        >
          <span
            v-if="i === 1"
            class="self-start mb-4 px-3 py-0.5 rounded-full bg-secondary-800 text-primary-900 font-display text-xs font-semibold"
            >推薦</span
          >
          <p class="text-xl font-black text-primary-0 mb-4">{{ item.name }}</p>
          <div class="pb-5 mb-5 border-b border-primary-600">
            <span class="font-display text-4xl font-bold text-secondary-800">${{ $formatCurrency(item.price) }}</span>
            <span class="text-sm text-primary-400"> 元</span>
          </div>
          <ul class="flex flex-col gap-3 grow mb-6">
            <li class="flex items-start gap-2 text-sm text-primary-200">
              <Check /> 包含 {{ item.credit_amount }} 堂課，一堂 50 分鐘
            </li>
            <li class="flex items-start gap-2 text-sm text-primary-200">
              <Check /> 平均每堂 ${{ $formatCurrency(item.avgPricePerCredit) }} 元
            </li>
          </ul>
          <button
            @click="buyCreditPackage(item.id)"
            :class="[
              'h-12 rounded-sm font-medium transition-all inline-flex items-center justify-center',
              i === 1
                ? 'bg-secondary-800 text-primary-900 font-bold hover:shadow-glow'
                : 'border border-primary-500 text-primary-200 hover:border-secondary-800 hover:text-secondary-800',
            ]"
          >
            選擇方案
          </button>
        </li>
      </ul>

      <div v-else class="py-24 text-center text-primary-500">載入方案中…</div>
    </section>

    <section class="bg-primary-800 py-14 md:py-20 border-t border-primary-700">
      <div v-reveal class="max-w-3xl mx-auto px-4 text-center">
        <h2 class="text-2xl md:text-3xl font-black text-primary-0 mb-3">立即購買課程組合包方案</h2>
        <p class="text-primary-300 mb-6">選擇適合你的課程包，開始你的健身之旅！</p>
        <a
          href="tel:+88622298332"
          class="inline-flex h-12 px-7 items-center border border-secondary-800 text-secondary-800 font-semibold rounded-sm hover:bg-secondary-800 hover:text-primary-900 transition-colors"
          >聯絡客服：(02) 229-8332</a
        >
      </div>
    </section>

    <RedirectModal
      v-if="redirectModal"
      message="您尚未登入，請先登入以繼續操作。"
      button-text="前往登入頁面"
      button-link="/login"
      @closeRedirectModal="closeRedirectModal"
    />
    <FitnessPlanSuccessModal
      v-if="fitnessPlanSuccessModal"
      @closeFitnessPlanSuccessModal="closeFitnessPlanSuccessModal"
    />
    <BackToTop />
  </div>
</template>

<script setup>
import { h, ref, computed, onMounted, getCurrentInstance } from "vue";
import RedirectModal from "../../components/RedirectModal.vue";
import FitnessPlanSuccessModal from "../../components/FitnessPlanSuccessModal.vue";
import SectionHeading from "../../components/SectionHeading.vue";
import BackToTop from "../../components/BackToTop.vue";
import { getCreditPackages, postCreditPackage } from "../../api/index.js";
import { getDataFromCookieByKey } from "../../utils/cookie.js";
import swalHandler from "../../utils/swalHandler.js";

const { proxy } = getCurrentInstance();

const Check = () =>
  h(
    "svg",
    { class: "w-5 h-5 shrink-0 text-secondary-800", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2.5" },
    [h("path", { d: "M5 13l4 4L19 7", "stroke-linecap": "round", "stroke-linejoin": "round" })],
  );

const creditPackageList = ref([]);
const redirectModal = ref(false);
const fitnessPlanSuccessModal = ref(false);

const processedCreditPackageList = computed(() =>
  creditPackageList.value.map((item) => ({
    ...item,
    avgPricePerCredit: Math.round(item.price / item.credit_amount),
  })),
);

const closeRedirectModal = () => (redirectModal.value = false);
const closeFitnessPlanSuccessModal = () => (fitnessPlanSuccessModal.value = false);

async function getCreditPackageList() {
  try {
    const { data } = await getCreditPackages();
    creditPackageList.value = data;
  } catch (error) {
    let msg = error.message;
    if (error.response && Object.hasOwn(error.response, "data")) msg = error.response.data.message;
    throw new Error(`[getCreditPackageList] error : ${msg}`);
  }
}

async function buyCreditPackage(id) {
  try {
    if (!getDataFromCookieByKey("token")) {
      redirectModal.value = true;
      return;
    }
    const { status } = await postCreditPackage(id);
    if (status === "success") fitnessPlanSuccessModal.value = true;
  } catch (error) {
    let msg = error.message;
    if (Object.hasOwn(error.response, "data")) {
      const { status, message } = error.response.data;
      msg = message;
      if (status === "failed") {
        swalHandler(proxy.$swal, message);
        return;
      }
    }
    throw new Error(`[buyCreditPackage] error : ${msg}`);
  }
}

onMounted(getCreditPackageList);
</script>
