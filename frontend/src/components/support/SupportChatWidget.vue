<template>
  <Teleport to="body">
    <div class="fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-3">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="translate-y-4 opacity-0"
        leave-active-class="transition duration-150 ease-in"
        leave-to-class="translate-y-4 opacity-0"
      >
        <ChatWindow v-if="store.isOpen" @close="store.close()" />
      </Transition>

      <ChatLauncher :is-open="store.isOpen" @toggle="store.toggle()" />
    </div>
  </Teleport>
</template>

<script setup>
import { watch } from "vue";
import { useSupportStore } from "../../stores/support.js";
import ChatLauncher from "./ChatLauncher.vue";
import ChatWindow from "./ChatWindow.vue";

const store = useSupportStore();

// 登入狀態變化（登入 / 登出）時重置 widget
watch(
  () => store.isLoggedIn,
  () => {
    store.resetForAuthChange();
    if (store.isOpen) store.open();
  },
);
</script>
