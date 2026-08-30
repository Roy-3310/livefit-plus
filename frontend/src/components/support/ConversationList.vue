<template>
  <div class="flex-1 overflow-y-auto p-3">
    <button
      type="button"
      @click="$emit('new')"
      class="mb-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-secondary-800/40 py-2 text-sm font-medium text-secondary-800 hover:bg-secondary-800/10"
    >
      <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 5v14M5 12h14" />
      </svg>
      新對話
    </button>

    <p
      v-if="conversations.length === 0"
      class="px-2 py-6 text-center text-sm text-primary-400"
    >
      還沒有對話紀錄
    </p>

    <ul class="space-y-1">
      <li v-for="c in conversations" :key="c.id">
        <div
          class="group flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-primary-700"
        >
          <button
            type="button"
            @click="$emit('open', c.id)"
            class="min-w-0 flex-1 text-left"
          >
            <p class="truncate text-primary-100">{{ c.title }}</p>
            <p class="truncate text-xs text-primary-400">
              {{ c.last_message_preview || "（尚無訊息）" }}
            </p>
          </button>
          <button
            type="button"
            @click="$emit('delete', c.id)"
            class="shrink-0 text-primary-500 opacity-0 transition-opacity hover:text-red-400 group-hover:opacity-100"
            aria-label="刪除對話"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 7h12M9 7V5h6v2m-7 0l1 12h6l1-12" />
            </svg>
          </button>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup>
defineProps({
  conversations: { type: Array, default: () => [] },
});
defineEmits(["open", "new", "delete"]);
</script>
