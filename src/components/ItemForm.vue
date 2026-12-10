<script>
export default {
  props: { statuses: { type: Array, required: true } },
  emits: ['create'],
  data() {
    return { title: '', status: 'new', priority: 1, titleError: '' }
  },
  methods: {
    submit() {
      const title = this.title.trim()
      if (!title) {
        this.titleError = 'Введи название задачи.'
        return
      }
      if (!this.statuses.some(status => status.id === this.status)) return
      if (![1, 2, 3].includes(this.priority)) return
      this.$emit('create', { title, status: this.status, priority: this.priority })
      this.title = ''
      this.titleError = ''
    },
  },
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
