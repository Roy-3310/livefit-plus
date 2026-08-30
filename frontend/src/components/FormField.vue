<template>
  <div class="flex flex-col gap-1.5">
    <label :for="id" class="text-sm font-medium text-primary-300">
      {{ label }} <span class="text-secondary-800">*</span>
    </label>
    <input
      :id="id"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      @input="$emit('update:modelValue', $event.target.value)"
      class="h-11 px-4 bg-primary-800 border border-primary-600 text-primary-0 rounded-sm placeholder:text-primary-500 focus:outline-none focus:border-secondary-800 focus:ring-1 focus:ring-secondary-800/40 transition-colors"
    />
  </div>
</template>

<script setup>
defineProps({
  id: String,
  label: String,
  type: { type: String, default: "text" },
  modelValue: { type: [String, Number], default: "" },
  placeholder: { type: String, default: "" },
  autocomplete: { type: String, default: "" },
});
defineEmits(["update:modelValue"]);
</script>
