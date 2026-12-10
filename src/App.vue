<script setup>
import { onMounted } from 'vue'
import FilterPanel from './components/FilterPanel.vue'
import ItemList from './components/ItemList.vue'
import ItemForm from './components/ItemForm.vue'
import { useItems } from './composables/useItems.js'

const { filters, uiStates, edgeCases, source, filter, query, loading, error,
  statuses, visibleItems, totalCount, visibleCount, doneCount,
  loadItems, createItem, removeItem, changeStatus, changeSource, showScenario, applyEdgeCase } = useItems()

function stateTitle(state) {
  return { loading: 'Загрузка', error: 'Ошибка', empty: 'Пустой список', success: 'Обычный список' }[state]
}
onMounted(loadItems)
</script>

<template>
  <main>
    <header>
      <p class="eyebrow">Практическая работа №14 · Vue 3 · Composition API</p>
      <h1>Менеджер задач</h1>
      <p>Планируй задачи и отслеживай их выполнение.</p>
    </header>
    <details v-if="uiStates.length" class="panel scenarios">
      <summary>Проверка состояний интерфейса</summary>
      <div class="actions">
        <button v-for="scenario in uiStates" :key="scenario.state" type="button"
          @click="showScenario(scenario)">{{ stateTitle(scenario.state) }}</button>
      </div>
      <p>«Обычный список» заново загружает исходные данные.</p>
    </details>
    <details v-if="edgeCases.length" class="panel migration">
      <summary>Данные и проверки миграции</summary>
      <label>Источник задач
        <select :value="source" @change="changeSource($event.target.value)">
          <option value="items.json">Исходные задачи №12</option>
          <option value="migration/items.json">Дополнительные элементы №13</option>
          <option value="quality/broken_items.json">Данные с пропущенными полями №14</option>
        </select>
      </label>
      <div class="actions">
        <button v-for="scenario in edgeCases" :key="scenario.case" type="button" @click="applyEdgeCase(scenario)">
          {{ scenario.case === 'empty_list' ? 'Пустой список' : 'Без необязательных полей' }}
        </button>
      </div>
    </details>
    <p v-if="loading" class="panel" role="status">Загрузка задач…</p>
    <section v-else-if="error" class="panel" role="alert">
      <p class="error">{{ error }}</p>
      <button type="button" @click="loadItems">Повторить загрузку</button>
    </section>
    <template v-else>
      <FilterPanel :filters="filters" :selected="filter" :query="query"
        @change-filter="filter = $event" @change-query="query = $event" />
      <p class="counts" role="status">Всего: {{ totalCount }} · Показано: {{ visibleCount }} · Готово: {{ doneCount }}</p>
      <p v-if="visibleCount === 0" class="panel">Задачи не найдены.</p>
      <ItemList v-else :items="visibleItems" :statuses="statuses" @remove="removeItem" @change-status="changeStatus" />
      <ItemForm :statuses="statuses" @create="createItem" />
    </template>
  </main>
</template>
