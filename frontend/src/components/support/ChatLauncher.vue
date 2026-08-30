<template>
  <button
    type="button"
    @click="$emit('toggle')"
    :aria-label="isOpen ? '關閉 AI 客服' : '開啟 AI 客服'"
    class="group flex h-14 w-14 items-center justify-center rounded-full bg-secondary-800 text-primary-900 shadow-lg shadow-secondary-800/30 transition-transform hover:scale-105 active:scale-95"
  >
    <svg
      v-if="!isOpen"
      class="h-6 w-6"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      viewBox="0 0 24 24"
    >
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M8 10h8M8 14h5m-5 6l-3 2V6a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H9l-1 2z"
      />
    </svg>
    <svg
      v-else
      class="h-6 w-6"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      viewBox="0 0 24 24"
    >
      <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  </button>
</template>

<script setup>
defineProps({ isOpen: { type: Boolean, default: false } });
defineEmits(["toggle"]);
</script>
