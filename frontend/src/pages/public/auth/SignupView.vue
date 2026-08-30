<template>
  <div class="flex min-h-screen bg-primary-900">
    <div class="relative hidden lg:block lg:w-[46%] overflow-hidden">
      <img src="/coach-strip-2.jpg" alt="" class="absolute inset-0 h-full w-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-t from-primary-900 via-primary-900/60 to-primary-900/30"></div>
      <div class="absolute inset-0 bg-grid"></div>
      <div class="relative h-full flex flex-col justify-between p-12">
        <AppLogo size="lg" />
        <div>
          <p class="font-display text-sm font-semibold tracking-[0.28em] uppercase text-secondary-800 mb-3">
            Join us
          </p>
          <h2 class="text-4xl font-black leading-[120%] text-primary-0">
            還差最後一步<br /><span class="text-secondary-800 text-glow">加入健身行列</span>
          </h2>
        </div>
      </div>
    </div>

    <div class="flex w-full lg:w-[54%] flex-col justify-center px-6 sm:px-12 py-12">
      <div v-reveal class="mx-auto w-full max-w-md">
        <router-link to="/" class="lg:hidden inline-block mb-8"><AppLogo size="md" /></router-link>
        <h1 class="text-3xl md:text-4xl font-black text-primary-0">註冊</h1>
        <p class="text-primary-400 mt-2 mb-8">建立帳號，開始你的訓練計畫</p>

        <form @submit.prevent="signup" class="space-y-4">
          <FormField id="email" label="電子郵件" type="email" v-model="user.email" />
          <FormField id="password" label="密碼" type="password" v-model="user.password" />
          <FormField id="confirmPassword" label="再次輸入密碼" type="password" v-model="user.confirmPassword" />
          <FormField id="nickname" label="暱稱" type="text" v-model="user.name" />

          <button
            type="submit"
            :disabled="loading"
            class="w-full h-12 bg-secondary-800 text-primary-900 font-bold rounded-sm hover:shadow-glow transition-shadow disabled:opacity-60 inline-flex items-center justify-center gap-2"
          >
            <span
              v-if="loading"
              class="h-4 w-4 border-2 border-primary-900/40 border-t-primary-900 rounded-full animate-spin"
            />
            {{ loading ? "註冊中…" : "註冊" }}
          </button>
        </form>

        <p class="text-center text-sm text-primary-400 mt-6">
          已有會員？
          <router-link to="/login" class="text-secondary-800 font-semibold hover:underline">前往登入</router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, getCurrentInstance } from "vue";
import { useRouter } from "vue-router";
import { postSignup } from "../../../api/index.js";
import swalHandler from "../../../utils/swalHandler.js";
import AppLogo from "../../../components/AppLogo.vue";
import FormField from "../../../components/FormField.vue";

const { proxy } = getCurrentInstance();
const router = useRouter();

const user = ref({ email: "", password: "", confirmPassword: "", name: "" });
const loading = ref(false);

function validatePasswordMatch() {
  if (user.value.password !== user.value.confirmPassword) {
    swalHandler(proxy.$swal, "密碼不一致");
    return false;
  }
  return true;
}

async function signup() {
  if (!validatePasswordMatch()) return;
  loading.value = true;
  try {
    const { status } = await postSignup(user.value);
    if (status === "success") {
      swalHandler(proxy.$swal, "註冊成功");
      setTimeout(() => {
        proxy.$swal.close();
        router.push("/login");
      }, 3000);
    }
  } catch (error) {
    let msg = error.message;
    if (Object.hasOwn(error.response, "data")) {
      const { status, message } = error.response.data;
      msg = message;
      if (status === "failed") {
        swalHandler(proxy.$swal, message);
        return;
      }
    }
    throw new Error(`[signup] error : ${msg}`);
  } finally {
    loading.value = false;
  }
}
</script>
