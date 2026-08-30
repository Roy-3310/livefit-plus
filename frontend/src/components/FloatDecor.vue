<template>
  <!-- 角落漂浮的幾何色塊，純裝飾 -->
  <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
    <span
      v-for="(s, i) in shapes"
      :key="i"
      class="poly absolute"
      :class="s.cls"
      :style="s.style"
    />
  </div>
</template>

<script setup>
const shapes = [
  {
    cls: "h-28 w-28 md:h-40 md:w-40 bg-secondary-800/12 animate-drift",
    style: { top: "6%", left: "-3%" },
  },
  {
    cls: "h-16 w-16 md:h-24 md:w-24 border border-secondary-700/35 animate-drift-slow",
    style: { top: "22%", left: "3%" },
  },
  {
    cls: "h-24 w-24 md:h-32 md:w-32 bg-primary-700/40 animate-drift-slow",
    style: { bottom: "8%", right: "-3%" },
  },
];
</script>

<style scoped>
.poly {
  clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%);
}
@media (prefers-reduced-motion: reduce) {
  .poly {
    animation: none;
  }
}
</style>
