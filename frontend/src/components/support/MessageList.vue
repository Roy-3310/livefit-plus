<template>
  <div ref="scroller" class="flex-1 space-y-3 overflow-y-auto px-4 py-4">
    <div
      v-if="messages.length === 0"
      class="flex h-full flex-col items-center justify-center px-4 text-center text-sm text-primary-400"
    >
      <p class="text-primary-200">嗨，我是 LiveFit+ AI 客服 🤖</p>
      <p class="mt-1">課程預約、方案購買、報名規則都可以問我。</p>
    </div>

    <MessageBubble v-for="(m, i) in messages" :key="m.id || i" :message="m" />

    <div v-if="canRetry" class="flex justify-start">
      <button
        type="button"
        @click="$emit('retry')"
        class="rounded-full border border-secondary-800/50 px-3 py-1 text-xs text-secondary-800 hover:bg-secondary-800/10"
      >
        重試
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from "vue";
import MessageBubble from "./MessageBubble.vue";

const props = defineProps({
  messages: { type: Array, default: () => [] },
  canRetry: { type: Boolean, default: false },
});
defineEmits(["retry"]);

const scroller = ref(null);

watch(
  () => props.messages.map((m) => m.content).join("|"),
  async () => {
    await nextTick();
    if (scroller.value) scroller.value.scrollTop = scroller.value.scrollHeight;
  },
  { immediate: true },
);
</script>
