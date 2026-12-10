<script setup>
import ItemCard from './ItemCard.vue'
defineProps({ items: { type: Array, required: true }, statuses: { type: Array, required: true } })
defineEmits(['remove', 'change-status'])
</script>

<template>
  <section class="items" aria-label="Список задач">
    <ItemCard v-for="item in items" :key="item.id" :item="item" :statuses="statuses"
      @remove="$emit('remove', $event)" @change-status="$emit('change-status', $event)" />
  </section>
</template>
