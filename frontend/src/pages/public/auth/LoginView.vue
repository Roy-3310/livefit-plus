<template>
  <div class="flex min-h-screen bg-primary-900">
    <!-- 左：品牌視覺 -->
    <div class="relative hidden lg:block lg:w-[46%] overflow-hidden">
      <img src="/about.jpg" alt="" class="absolute inset-0 h-full w-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-t from-primary-900 via-primary-900/60 to-primary-900/30"></div>
      <div class="absolute inset-0 bg-grid"></div>
      <div class="relative h-full flex flex-col justify-between p-12">
        <AppLogo size="lg" />
        <div>
          <p class="font-display text-sm font-semibold tracking-[0.28em] uppercase text-secondary-800 mb-3">
            Welcome back
          </p>
          <h2 class="text-4xl font-black leading-[120%] text-primary-0">
            繼續你的<br /><span class="text-secondary-800 text-glow">訓練旅程</span>
          </h2>
        </div>
      </div>
    </div>

    <!-- 右：表單 -->
    <div class="flex w-full lg:w-[54%] flex-col justify-center px-6 sm:px-12 py-12">
      <div v-reveal class="mx-auto w-full max-w-md">
        <router-link to="/" class="lg:hidden inline-block mb-8"><AppLogo size="md" /></router-link>
        <h1 class="text-3xl md:text-4xl font-black text-primary-0">登入</h1>
        <p class="text-primary-400 mt-2 mb-8">輸入你的帳號和密碼</p>

        <form @submit.prevent="login" class="space-y-5">
          <FormField id="email" label="電子郵件" type="email" v-model="user.email" />
          <FormField id="password" label="密碼" type="password" v-model="user.password" />

          <button
            type="submit"
            :disabled="loading"
            class="w-full h-12 bg-secondary-800 text-primary-900 font-bold rounded-sm hover:shadow-glow transition-shadow disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
          >
            <span
              v-if="loading"
              class="h-4 w-4 border-2 border-primary-900/40 border-t-primary-900 rounded-full animate-spin"
            />
            {{ loading ? "登入中…" : "登入" }}
          </button>
        </form>

        <p class="text-center text-sm text-primary-400 mt-6">
          還沒有帳號？
          <router-link to="/signup" class="text-secondary-800 font-semibold hover:underline">立即註冊</router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, getCurrentInstance } from "vue";
import { useRouter } from "vue-router";
import { postLogin } from "../../../api/index.js";
import swalHandler from "../../../utils/swalHandler.js";
import { setKeyFromCookie } from "../../../utils/cookie.js";
import { jwtDecode } from "jwt-decode";
import { useUserStore } from "../../../stores/user.js";
import AppLogo from "../../../components/AppLogo.vue";
import FormField from "../../../components/FormField.vue";

const { proxy } = getCurrentInstance();
const router = useRouter();
const { setCurrentUser } = useUserStore();

const user = ref({ email: "", password: "" });
const loading = ref(false);

async function login() {
  loading.value = true;
  try {
    const { data } = await postLogin(user.value);
    const { role, exp } = jwtDecode(data.token);
    setKeyFromCookie("token", data.token, exp);
    setCurrentUser({ name: data.user.name, role });
    if (role === "COACH") router.push("/coach/profile");
    else if (role === "USER") router.push("/user/dashboard");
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
    throw new Error(`[login] error : ${msg}`);
  } finally {
    loading.value = false;
  }
}
</script>
