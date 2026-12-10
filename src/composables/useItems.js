import { ref, computed } from 'vue'
import { normalizeItems, filterItems } from '../utils/items.js'

export function useItems() {
  const items = ref([])
  const filters = ref([])
  const uiStates = ref([])
  const edgeCases = ref([])
  const source = ref('items.json')
  const filter = ref('all')
  const query = ref('')
  const loading = ref(false)
  const error = ref('')
  let nextId = 1
  let requestId = 0

  const statuses = computed(() => filters.value.filter(option => option.id !== 'all'))
  const visibleItems = computed(() => filterItems(items.value, filter.value, query.value))
  const totalCount = computed(() => items.value.length)
  const visibleCount = computed(() => visibleItems.value.length)
  const doneCount = computed(() => items.value.filter(item => item.status === 'done').length)

  function replaceItems(rows) {
    items.value = normalizeItems(rows)
    nextId = Math.max(0, ...items.value.map(item => item.id)) + 1
  }
  async function readData(name) {
    const response = await fetch(`${import.meta.env.BASE_URL}data/${name}`)
    if (!response.ok) throw new Error('Не удалось загрузить данные. Попробуй ещё раз.')
    return response.json()
  }
  async function loadItems() {
    const currentRequest = ++requestId
    loading.value = true
    error.value = ''
    try {
      const [rows, options, states, cases] = await Promise.all([
        readData(source.value), readData('filters.json'), readData('ui_states.json'), readData('migration/edge_cases.json'),
      ])
      if (![options, states, cases].every(Array.isArray)) throw new Error('Неверный формат справочных данных.')
      if (currentRequest !== requestId) return
      replaceItems(rows)
      filters.value = options
      uiStates.value = states
      edgeCases.value = cases
    } catch (exception) {
      if (currentRequest !== requestId) return
      error.value = exception instanceof Error ? exception.message : 'Ошибка загрузки.'
    } finally { if (currentRequest === requestId) loading.value = false }
  }
  function createItem(values) {
    if (!values.title.trim() || !statuses.value.some(option => option.id === values.status)) return
    const [item] = normalizeItems([{ id: nextId++, ...values }])
    items.value.push(item)
  }
  function removeItem(id) { items.value = items.value.filter(item => item.id !== id) }
  function changeStatus({ id, status }) {
    if (!statuses.value.some(option => option.id === status)) return
    items.value = items.value.map(item => item.id === id ? { ...item, status } : item)
  }
  function resetFilter() { filter.value = 'all'; query.value = '' }
  function changeSource(path) {
    if (!['items.json', 'migration/items.json', 'quality/broken_items.json'].includes(path)) return
    source.value = path
    resetFilter()
    return loadItems()
  }
  function showScenario(scenario) {
    if (scenario.state !== 'success') requestId++
    if (scenario.state === 'success') { resetFilter(); return loadItems() }
    loading.value = scenario.state === 'loading'
    error.value = scenario.state === 'error' ? scenario.message : ''
    if (scenario.state === 'empty') replaceItems([])
  }
  function applyEdgeCase(scenario) {
    requestId++
    resetFilter()
    loading.value = false
    error.value = ''
    try { replaceItems(scenario.items) }
    catch (exception) { error.value = exception.message }
  }
  return { items, filters, uiStates, edgeCases, source, filter, query, loading, error,
    statuses, visibleItems, totalCount, visibleCount, doneCount,
    loadItems, createItem, removeItem, changeStatus, changeSource, showScenario, applyEdgeCase }
}
