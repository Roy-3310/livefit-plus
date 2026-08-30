<template>
  <div :class="['flex', isUser ? 'justify-end' : 'justify-start']">
    <div
      :class="[
        'max-w-[80%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-sm leading-relaxed',
        isUser
          ? 'bg-secondary-800 text-primary-900 rounded-br-sm'
          : message.error
            ? 'bg-red-500/10 text-red-400 border border-red-500/30 rounded-bl-sm'
            : 'bg-primary-700 text-primary-100 rounded-bl-sm',
      ]"
    >
      <span v-if="message.pending" class="inline-flex gap-1 py-1">
        <span class="h-1.5 w-1.5 animate-bounce rounded-full bg-primary-300 [animation-delay:-0.3s]" />
        <span class="h-1.5 w-1.5 animate-bounce rounded-full bg-primary-300 [animation-delay:-0.15s]" />
        <span class="h-1.5 w-1.5 animate-bounce rounded-full bg-primary-300" />
      </span>
      <template v-else>{{ message.content }}</template>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  message: { type: Object, required: true },
});

const isUser = computed(() => props.message.role === "user");
</script>
