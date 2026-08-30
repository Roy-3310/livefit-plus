<template>
  <div class="space-y-10">
    <header v-reveal>
      <p class="font-display text-xs font-semibold tracking-[0.24em] uppercase text-secondary-800 mb-2">
        Dashboard
      </p>
      <h1 class="text-3xl md:text-4xl font-black text-primary-0">
        數據<span class="text-secondary-800">儀表板</span>
      </h1>
      <p class="mt-2 text-primary-400">即時掌握方案銷售、預約狀況與營收表現。</p>
    </header>

    <section v-reveal>
      <h2 class="text-xl font-black text-primary-0 mb-4">
        當月方案<span class="text-secondary-800">購買比例</span>
      </h2>
      <div class="border border-primary-600 bg-primary-800/50 rounded-lg p-4">
        <div ref="purchaseRatioPieDom" class="w-full h-[340px] md:h-[520px]"></div>
      </div>
    </section>

    <section>
      <h2 v-reveal class="text-xl font-black text-primary-0 mb-4">
        當月整體<span class="text-secondary-800">使用情況</span>
      </h2>

      <div v-reveal="{ stagger: 90 }" class="grid gap-5 md:grid-cols-2 xl:grid-cols-12">
        <StatCard class="xl:col-span-3" label="預約課程數" :value="3200" trend="+150" />
        <StatCard class="xl:col-span-3" label="本月活躍用戶數" :value="1400" trend="+150" />

        <div class="md:col-span-2 xl:col-span-6 relative border border-primary-600 bg-primary-800/50 rounded-lg p-6">
          <p class="text-sm text-primary-400 mb-1">當月總收入</p>
          <p class="font-display text-4xl font-bold text-secondary-800" v-count="{ value: 450000, prefix: '$' }">$0</p>
          <div ref="monthlyIncomeBasicAreaDom" class="w-full h-[90px] mt-3"></div>
          <span class="absolute top-6 right-6 text-secondary-800 text-sm font-bold">+10% ↑</span>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted, h } from "vue";
import purchaseRatioPie from "../../chart/purchaseRatioPie.js";
import monthlyIncomeBasicArea from "../../chart/monthlyIncomeBasicArea.js";

const StatCard = (props) =>
  h(
    "div",
    { class: `border border-primary-600 bg-primary-800/50 rounded-lg p-6 flex items-center justify-between hover:border-secondary-800 transition-colors ${props.class || ""}` },
    [
      h("div", [
        h("p", { class: "font-display text-4xl font-bold text-secondary-800" }, Number(props.value).toLocaleString("en-US")),
        h("p", { class: "text-sm font-medium text-primary-300 mt-1" }, props.label),
      ]),
      h("span", { class: "text-secondary-800 text-sm font-bold" }, `${props.trend} ↑`),
    ],
  );

const purchaseRatioPieDom = ref();
const monthlyIncomeBasicAreaDom = ref();

const purchaseRatioData = [
  { value: 3, name: "7 天方案" },
  { value: 10, name: "14 天方案" },
  { value: 2, name: "21 天方案" },
];
const monthlyIncomeBasicAreaData = [10, 20, 80, 100, 60, 30, 50];

onMounted(() => {
  const pie = purchaseRatioPie(purchaseRatioPieDom.value);
  pie.setOption(purchaseRatioData);
  window.addEventListener("resize", pie.resize);

  const area = monthlyIncomeBasicArea(monthlyIncomeBasicAreaDom.value);
  area.setOption(monthlyIncomeBasicAreaData);
  window.addEventListener("resize", area.resize);
});
</script>
