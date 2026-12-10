<script>
import FilterPanel from './components/FilterPanel.vue'
import ItemList from './components/ItemList.vue'
import ItemForm from './components/ItemForm.vue'

export default {
  components: { FilterPanel, ItemList, ItemForm },
  data() {
    return {
      items: [], filters: [], uiStates: [], filter: 'all', query: '',
      loading: false, error: '', nextId: 1,
    }
  },
  computed: {
    statuses() { return this.filters.filter(filter => filter.id !== 'all') },
    visibleItems() {
      const query = this.query.trim().toLocaleLowerCase('ru')
      return this.items.filter(item =>
        (this.filter === 'all' || item.status === this.filter) &&
        item.title.toLocaleLowerCase('ru').includes(query))
    },
    totalCount() { return this.items.length },
    visibleCount() { return this.visibleItems.length },
    doneCount() { return this.items.filter(item => item.status === 'done').length },
  },
  mounted() { this.loadItems() },
  methods: {
    async loadItems() {
      this.loading = true
      this.error = ''
      try {
        const results = await Promise.all(['items', 'filters', 'ui_states'].map(async name => {
          const response = await fetch(`${import.meta.env.BASE_URL}data/${name}.json`)
          if (!response.ok) throw new Error('Не удалось загрузить данные. Попробуй ещё раз.')
          const data = await response.json()
          if (!Array.isArray(data)) throw new Error('Неверный формат данных.')
          return data
        }))
        const [items, filters, states] = results
        const uniqueIds = new Set(items.map(item => item.id))
        const statusIds = filters.filter(filter => filter.id !== 'all').map(filter => filter.id)
        if (uniqueIds.size !== items.length || !items.every(item => Number.isSafeInteger(item.id) && item.id > 0 &&
          typeof item.title === 'string' &&
          item.title.trim() && statusIds.includes(item.status) && [1, 2, 3].includes(item.priority))) {
          throw new Error('В файле есть некорректная задача.')
        }
        this.items = items.map(item => ({ ...item }))
        this.filters = filters
        this.uiStates = states
        this.nextId = Math.max(0, ...items.map(item => item.id)) + 1
      } catch (error) {
        this.error = error instanceof Error ? error.message : 'Ошибка загрузки.'
      } finally { this.loading = false }
    },
    createItem(values) {
      if (!values.title.trim() || !this.statuses.some(status => status.id === values.status)) return
      this.items.push({ id: this.nextId++, ...values })
    },
    removeItem(id) { this.items = this.items.filter(item => item.id !== id) },
    changeStatus({ id, status }) {
      if (!this.statuses.some(option => option.id === status)) return
      this.items = this.items.map(item => item.id === id ? { ...item, status } : item)
    },
    showScenario(scenario) {
      if (scenario.state === 'success') {
        this.filter = 'all'
        this.query = ''
        this.loadItems()
        return
      }
      this.loading = scenario.state === 'loading'
      this.error = scenario.state === 'error' ? scenario.message : ''
      if (scenario.state === 'empty') this.items = []
    },
    stateTitle(state) {
      return { loading: 'Загрузка', error: 'Ошибка', empty: 'Пустой список', success: 'Обычный список' }[state]
    },
  },
}
</script>

<template>
  <main>
    <header>
      <p class="eyebrow">Практическая работа №12 · Vue 3 · Options API</p>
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
