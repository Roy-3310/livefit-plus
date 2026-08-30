<template>
  <footer class="relative bg-primary-800 border-t border-primary-700 overflow-hidden">
    <div class="absolute inset-0 bg-grid" aria-hidden="true"></div>
    <div class="relative max-w-7xl mx-auto px-4 md:px-8 lg:px-16 xl:px-24 py-14">
      <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-8 pb-10 border-b border-primary-700">
        <div class="max-w-xs">
          <router-link to="/" class="inline-block mb-3">
            <AppLogo size="lg" />
          </router-link>
          <p class="text-sm text-primary-400 leading-[170%]">
            線上健身教練平台，陪你用科學化的方式，穩定達成訓練目標。
          </p>
        </div>

        <nav class="flex gap-14">
          <div>
            <p class="font-display text-xs font-semibold tracking-[0.2em] uppercase text-secondary-800 mb-3">Explore</p>
            <ul class="flex flex-col gap-2">
              <li><router-link to="/coaches" class="text-sm text-primary-300 hover:text-secondary-800 transition-colors">尋找教練</router-link></li>
              <li><router-link to="/fitness-plans" class="text-sm text-primary-300 hover:text-secondary-800 transition-colors">健身方案</router-link></li>
            </ul>
          </div>
          <div>
            <p class="font-display text-xs font-semibold tracking-[0.2em] uppercase text-secondary-800 mb-3">Contact</p>
            <ul class="flex flex-col gap-2 text-sm text-primary-300">
              <li><a href="tel:+88622298332" class="hover:text-secondary-800 transition-colors">(02) 229-8332</a></li>
              <li>service@livefit.test</li>
            </ul>
          </div>
        </nav>
      </div>

      <div class="flex flex-col sm:flex-row-reverse items-center justify-between gap-5 pt-8">
        <div class="flex gap-3">
          <a
            v-for="s in socials"
            :key="s.label"
            :href="s.href"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="s.label"
            class="h-9 w-9 grid place-items-center border border-primary-600 rounded-sm text-primary-300 hover:border-secondary-800 hover:text-secondary-800 transition-colors"
          >
            <img :src="s.icon" :alt="s.label" class="w-4 h-4 opacity-70" />
          </a>
        </div>
        <p class="text-sm text-primary-500">© 2025 LiveFit+. All rights reserved.</p>
      </div>
    </div>
  </footer>
</template>

<script setup>
import AppLogo from "../components/AppLogo.vue";

const socials = [
  { label: "Facebook", href: "https://www.facebook.com", icon: "/facebook.png" },
  { label: "Instagram", href: "https://www.instagram.com", icon: "/instagram.png" },
  { label: "X", href: "https://www.x.com", icon: "/x.png" },
];
</script>
