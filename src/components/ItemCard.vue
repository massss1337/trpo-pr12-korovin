<script>
export default {
  props: {
    item: { type: Object, required: true },
    statuses: { type: Array, required: true },
  },
  emits: ['remove', 'change-status'],
}
</script>

<template>
  <article class="card">
    <h2>{{ item.title }}</h2>
    <p>Приоритет: {{ item.priority }}</p>
    <label>Статус задачи
      <select :value="item.status" @change="$emit('change-status', { id: item.id, status: $event.target.value })">
        <option v-for="status in statuses" :key="status.id" :value="status.id">{{ status.title }}</option>
      </select>
    </label>
    <button class="danger" type="button" @click="$emit('remove', item.id)">Удалить</button>
  </article>
</template>
