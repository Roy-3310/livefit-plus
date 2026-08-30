<template>
  <div v-reveal class="mb-8">
    <p
      v-if="eyebrow"
      class="font-display text-xs font-semibold tracking-[0.24em] uppercase text-secondary-800 mb-2"
    >
      {{ eyebrow }}
    </p>
    <h1 class="text-3xl md:text-4xl font-black leading-[115%] text-primary-0">
      <slot />
    </h1>
    <p v-if="$slots.desc" class="mt-2 text-primary-400 leading-[170%]">
      <slot name="desc" />
    </p>
  </div>
</template>

<script setup>
defineProps({ eyebrow: { type: String, default: "" } });
</script>
