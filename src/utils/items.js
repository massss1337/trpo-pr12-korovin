export function normalizeItems(rows) {
  if (!Array.isArray(rows)) throw new Error('Неверный формат списка задач.')
  const ids = new Set()
  return rows.map(row => {
    if (!row || !Number.isSafeInteger(row.id) || row.id < 1 || ids.has(row.id)) {
      throw new Error('Идентификаторы задач должны быть уникальными положительными числами.')
    }
    ids.add(row.id)
    const title = typeof row.title === 'string' && row.title.trim() ? row.title.trim() : 'Без названия'
    const status = row.status ?? (row.active === true ? 'doing' : 'new')
    if (!['new', 'doing', 'done'].includes(status)) throw new Error('Неизвестный статус задачи.')
    const priority = row.priority ?? 1
    if (![1, 2, 3].includes(priority)) throw new Error('Неверный приоритет задачи.')
    return { id: row.id, title, status, priority, searchTitle: title.toLocaleLowerCase('ru') }
  })
}

export function filterItems(items, filter, query) {
  const normalized = query.trim().toLocaleLowerCase('ru')
  return items.filter(item => (filter === 'all' || item.status === filter) &&
    (item.searchTitle ?? item.title.toLocaleLowerCase('ru')).includes(normalized))
}
