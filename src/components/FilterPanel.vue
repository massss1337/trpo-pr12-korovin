<script>
export default {
  props: {
    filters: { type: Array, required: true },
    selected: { type: String, required: true },
    query: { type: String, required: true },
  },
  emits: ['change-filter', 'change-query'],
}
</script>

<template>
  <section class="panel filters" aria-label="Фильтры задач">
    <label>Статус
      <select :value="selected" @change="$emit('change-filter', $event.target.value)">
        <option v-for="filter in filters" :key="filter.id" :value="filter.id">{{ filter.title }}</option>
      </select>
    </label>
    <label>Поиск по названию
      <input type="search" :value="query" @input="$emit('change-query', $event.target.value)" placeholder="Название задачи">
    </label>
  </section>
</template>
