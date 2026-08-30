<template>
  <div v-reveal:left class="inline-flex items-center">
    <div
      class="bg-secondary-800 text-primary-900 font-black text-lg md:text-xl leading-none pl-5 pr-8 py-3 [clip-path:polygon(0_0,100%_0,calc(100%-16px)_100%,0_100%)]"
    >
      <slot />
    </div>
    <span class="ml-3 h-[2px] w-16 md:w-28 bg-gradient-to-r from-secondary-800 to-transparent" />
  </div>
</template>
