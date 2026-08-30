<template>
  <div
    class="flex flex-col overflow-hidden rounded-2xl border border-primary-700 bg-primary-800 shadow-2xl
           h-[70vh] w-[calc(100vw-2rem)] max-w-[380px] sm:h-[560px]"
  >
    <!-- header -->
    <header
      class="flex items-center gap-2 border-b border-primary-700 bg-primary-900 px-4 py-3"
    >
      <button
        v-if="showBack"
        type="button"
        @click="store.startNewConversation()"
        class="text-primary-400 hover:text-primary-100"
        aria-label="返回"
      >
        <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-semibold text-primary-0">AI 客服</p>
        <p class="truncate text-xs text-primary-400">
          {{ store.isLoggedIn ? "已登入 · 對話會保留" : "訪客模式 · 對話不會保留" }}
        </p>
      </div>

      <button
        v-if="store.isLoggedIn && store.view === 'chat'"
        type="button"
        @click="store.showList()"
        class="text-primary-400 hover:text-secondary-800"
        aria-label="對話紀錄"
      >
        <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <button
        type="button"
        @click="$emit('close')"
        class="text-primary-400 hover:text-primary-100"
        aria-label="關閉"
      >
        <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </header>

    <!-- guest hint -->
    <div
      v-if="!store.isLoggedIn"
      class="border-b border-primary-700 bg-secondary-800/10 px-4 py-2 text-xs text-secondary-500"
    >
      <router-link to="/login" class="font-medium text-secondary-800 underline" @click="$emit('close')">
        登入
      </router-link>
      以保留對話紀錄。
    </div>

    <!-- body -->
    <ConversationList
      v-if="store.view === 'list'"
      :conversations="store.conversations"
      @open="store.openConversation($event)"
      @new="store.startNewConversation()"
      @delete="store.removeConversation($event)"
    />

    <template v-else>
      <MessageList
        :messages="store.messages"
        :can-retry="store.canRetry"
        @retry="store.retryLast()"
      />
      <p
        v-if="store.errorMsg && !store.canRetry"
        class="px-4 pb-1 text-xs text-red-400"
      >
        {{ store.errorMsg }}
      </p>
      <MessageInput
        :disabled="store.status === 'loading'"
        @send="store.sendMessage($event)"
      />
    </template>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useSupportStore } from "../../stores/support.js";
import ConversationList from "./ConversationList.vue";
import MessageList from "./MessageList.vue";
import MessageInput from "./MessageInput.vue";

defineEmits(["close"]);

const store = useSupportStore();

const showBack = computed(
  () => store.isLoggedIn && store.view === "chat" && store.conversationsLoaded,
);
</script>
