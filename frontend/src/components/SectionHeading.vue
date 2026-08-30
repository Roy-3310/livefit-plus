<template>
  <div
    v-reveal
    :class="['flex flex-col gap-2', align === 'center' ? 'items-center text-center' : 'items-start text-left']"
  >
    <span
      v-if="label"
      class="font-display text-xs md:text-sm font-semibold tracking-[0.28em] uppercase text-secondary-800"
    >
      <span class="inline-block h-2 w-2 bg-secondary-800 mr-2 align-middle [clip-path:polygon(0_0,100%_50%,0_100%)]" />
      {{ label }}
    </span>
    <h2
      class="text-[28px] md:text-[34px] lg:text-[44px] font-black leading-[115%] tracking-tight text-primary-0"
    >
      <slot />
    </h2>
    <p
      v-if="$slots.desc"
      :class="['text-sm md:text-base font-normal leading-[160%] text-primary-300 mt-1', align === 'center' ? 'max-w-2xl' : 'max-w-xl']"
    >
      <slot name="desc" />
    </p>
  </div>
</template>

<script setup>
defineProps({
  label: { type: String, default: "" },
  align: { type: String, default: "center" },
});
</script>
