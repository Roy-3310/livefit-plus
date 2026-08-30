<template>
  <form
    @submit.prevent="submit"
    class="flex items-end gap-2 border-t border-primary-700 bg-primary-900 p-3"
  >
    <textarea
      ref="ta"
      v-model="text"
      :disabled="disabled"
      rows="1"
      :maxlength="maxLength"
      placeholder="輸入訊息…"
      @keydown.enter.exact.prevent="submit"
      class="max-h-28 flex-1 resize-none rounded-lg border border-primary-600 bg-primary-800 px-3 py-2 text-sm text-primary-100 placeholder:text-primary-500 focus:border-secondary-800 focus:outline-none disabled:opacity-50"
    />
    <button
      type="submit"
      :disabled="disabled || !text.trim()"
      class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary-800 text-primary-900 transition-opacity disabled:opacity-40"
      aria-label="送出"
    >
      <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </button>
  </form>
</template>

<script setup>
import { ref, watch, nextTick } from "vue";

const props = defineProps({
  disabled: { type: Boolean, default: false },
  maxLength: { type: Number, default: 2000 },
});
const emit = defineEmits(["send"]);

const text = ref("");
const ta = ref(null);

watch(text, async () => {
  await nextTick();
  if (ta.value) {
    ta.value.style.height = "auto";
    ta.value.style.height = `${Math.min(ta.value.scrollHeight, 112)}px`;
  }
});

function submit() {
  const value = text.value.trim();
  if (!value || props.disabled) return;
  emit("send", value);
  text.value = "";
}
</script>
