<template>
  <header
    :class="[
      'sticky top-0 z-40 transition-colors duration-300',
      scrolled
        ? 'bg-primary-900/95 border-b border-primary-700'
        : 'bg-gradient-to-b from-primary-900/80 to-transparent border-b border-transparent',
    ]"
  >
    <div class="max-w-7xl mx-auto px-4 md:px-8 lg:px-16 xl:px-24">
      <div class="flex justify-between items-center h-18 relative">
        <router-link to="/" @click="closeMobileMenu" aria-label="LiveFit+ 首頁">
          <AppLogo size="md" />
        </router-link>

        <nav class="hidden md:flex md:absolute md:left-1/2 md:-translate-x-1/2">
          <ul class="flex gap-8">
            <li v-for="link in navLinks" :key="link.to">
              <router-link
                :to="link.to"
                class="group relative py-2 text-sm font-medium text-primary-300 hover:text-primary-0 transition-colors"
                active-class="!text-primary-0"
              >
                {{ link.label }}
                <span
                  class="absolute left-0 -bottom-0.5 h-0.5 w-full origin-left scale-x-0 bg-secondary-800 transition-transform duration-300 group-hover:scale-x-100"
                  :class="isActive(link.to) && '!scale-x-100'"
                />
              </router-link>
            </li>
          </ul>
        </nav>

        <div class="hidden md:flex items-center gap-4">
          <router-link
            v-if="!name"
            to="/login"
            class="h-11 px-6 inline-flex items-center bg-secondary-800 text-primary-900 font-bold text-sm rounded-sm hover:shadow-glow transition-shadow"
            >立即加入</router-link
          >
          <template v-else>
            <span class="text-sm text-primary-300">
              歡迎，<span class="text-primary-0 font-semibold">{{ name }}</span>
            </span>
            <router-link
              v-if="dashboard"
              :to="dashboard.to"
              class="h-11 px-5 inline-flex items-center border border-secondary-800 text-secondary-800 font-medium text-sm rounded-sm hover:bg-secondary-800 hover:text-primary-900 transition-colors"
              >{{ dashboard.label }}</router-link
            >
            <button
              @click="logout"
              class="text-primary-300 hover:text-secondary-800 transition-colors"
              aria-label="登出"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </template>
        </div>

        <button
          @click="toggleMobileMenu"
          class="md:hidden p-2 text-primary-300 hover:text-secondary-800"
          aria-label="選單"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path v-if="!isMobileMenuOpen" stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            <path v-else stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <transition
        enter-active-class="transition-all duration-300 ease-out overflow-hidden"
        leave-active-class="transition-all duration-200 ease-in overflow-hidden"
        enter-from-class="max-h-0 opacity-0"
        enter-to-class="max-h-96 opacity-100"
        leave-from-class="max-h-96 opacity-100"
        leave-to-class="max-h-0 opacity-0"
      >
        <nav
          v-if="isMobileMenuOpen"
          class="md:hidden absolute top-18 left-0 right-0 bg-primary-900 border-b border-primary-700 py-4 z-50 shadow-xl"
        >
          <ul class="flex flex-col gap-1 px-4">
            <li v-if="name" class="px-2 py-2 text-sm text-primary-300">
              歡迎，<span class="text-primary-0 font-semibold">{{ name }}</span>
            </li>
            <li v-for="link in navLinks" :key="link.to">
              <router-link
                :to="link.to"
                @click="closeMobileMenu"
                class="block px-2 py-2.5 text-primary-300 hover:text-secondary-800 font-medium"
                active-class="!text-secondary-800"
                >{{ link.label }}</router-link
              >
            </li>
            <li v-if="!name">
              <router-link to="/login" @click="closeMobileMenu" class="block px-2 py-2.5 text-secondary-800 font-semibold">立即加入</router-link>
            </li>
            <li v-if="dashboard">
              <router-link :to="dashboard.to" @click="closeMobileMenu" class="block px-2 py-2.5 text-primary-300 hover:text-secondary-800 font-medium">{{ dashboard.label }}</router-link>
            </li>
            <li v-if="name">
              <button @click="closeMobileMenu(), logout()" class="block w-full text-left px-2 py-2.5 text-primary-300 hover:text-secondary-800 font-medium">登出</button>
            </li>
          </ul>
        </nav>
      </transition>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter } from "vue-router";
import { useUserStore } from "../stores/user.js";
import { removeCookie } from "../utils/cookie.js";
import AppLogo from "../components/AppLogo.vue";

const route = useRoute();
const router = useRouter();
const { name, role } = storeToRefs(useUserStore());
const { setCurrentUser } = useUserStore();

const navLinks = [
  { to: "/coaches", label: "尋找教練" },
  { to: "/fitness-plans", label: "健身方案" },
];

const dashboard = computed(() => {
  if (role.value === "USER") return { to: "/user/dashboard", label: "會員介面" };
  if (role.value === "COACH") return { to: "/coach/profile", label: "教練介面" };
  return null;
});

const isActive = (to) => route.path.startsWith(to);

const isMobileMenuOpen = ref(false);
const toggleMobileMenu = () => (isMobileMenuOpen.value = !isMobileMenuOpen.value);
const closeMobileMenu = () => (isMobileMenuOpen.value = false);

const scrolled = ref(false);
const onScroll = () => (scrolled.value = window.scrollY > 20);
onMounted(() => {
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
});
onUnmounted(() => window.removeEventListener("scroll", onScroll));

function logout() {
  removeCookie("token");
  setCurrentUser({ name: "", role: "" });
  router.push("/");
}
</script>

<style scoped>
.h-18 {
  height: 4.5rem;
}
.top-18 {
  top: 4.5rem;
}
</style>
