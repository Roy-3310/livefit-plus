<template>
  <span
    :class="['font-display font-bold tracking-tight select-none inline-flex items-center', sizeClass]"
  >
    <span class="text-primary-0">LIVE</span><span class="text-secondary-800">FIT</span>
    <span
      class="ml-0.5 inline-block h-[0.5em] w-[0.5em] bg-secondary-800 [clip-path:polygon(50%_0,100%_50%,50%_100%,0_50%)]"
    />
  </span>
</template>

<script setup>
import { computed } from "vue";
const props = defineProps({ size: { type: String, default: "md" } });
const sizeClass = computed(
  () => ({ sm: "text-lg", md: "text-xl", lg: "text-2xl" })[props.size] || "text-xl",
);
</script>
