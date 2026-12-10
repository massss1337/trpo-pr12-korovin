<script setup>
import { ref } from 'vue'
const props = defineProps({ statuses: { type: Array, required: true } })
const emit = defineEmits(['create'])
const title = ref('')
const status = ref('new')
const priority = ref(1)
const titleError = ref('')
function submit() {
  const normalized = title.value.trim()
  if (!normalized) { titleError.value = 'Введи название задачи.'; return }
  if (!props.statuses.some(option => option.id === status.value) || ![1, 2, 3].includes(priority.value)) return
  emit('create', { title: normalized, status: status.value, priority: priority.value })
  title.value = ''
  titleError.value = ''
}
</script>

<template>
  <form class="panel create-form" novalidate @submit.prevent="submit">
    <h2>Новая задача</h2>
    <label>Название
      <input v-model="title" type="text" :aria-invalid="Boolean(titleError)" aria-describedby="title-error">
      <span v-if="titleError" id="title-error" class="error" role="alert">{{ titleError }}</span>
    </label>
    <label>Начальный статус
      <select v-model="status">
        <option v-for="option in statuses" :key="option.id" :value="option.id">{{ option.title }}</option>
      </select>
    </label>
    <label>Приоритет
      <select v-model.number="priority">
        <option :value="1">1</option><option :value="2">2</option><option :value="3">3</option>
      </select>
    </label>
    <button type="submit">Добавить задачу</button>
  </form>
</template>
