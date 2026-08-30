import { ref, onMounted, onBeforeUnmount } from "vue";

// 元素是否在視窗內 —— 用來暫停離開畫面的無限動畫，降低合成負擔
export function useInView(options = {}) {
  const target = ref(null);
  const inView = ref(false);
  let io = null;

  onMounted(() => {
    if (!target.value || typeof IntersectionObserver === "undefined") {
      inView.value = true;
      return;
    }
    io = new IntersectionObserver(
      ([entry]) => {
        inView.value = entry.isIntersecting;
      },
      { rootMargin: "120px", ...options },
    );
    io.observe(target.value);
  });

  onBeforeUnmount(() => io && io.disconnect());

  return { target, inView };
}
