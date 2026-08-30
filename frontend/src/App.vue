<script setup>
import Header from "./layouts/LayoutHeader.vue";
import Footer from "./layouts/LayoutFooter.vue";
import SupportChatWidget from "./components/support/SupportChatWidget.vue";
</script>

<template>
  <Header />
  <router-view />
  <Footer />
  <SupportChatWidget />
</template>
