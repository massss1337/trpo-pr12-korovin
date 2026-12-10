import { it, expect, vi } from 'vitest'
import { useItems } from '../src/composables/useItems.js'

it('поздний ответ старого запроса не заменяет новый источник', async () => {
  let finishOld
  const old = new Promise(resolve => { finishOld = resolve })
  vi.stubGlobal('fetch', vi.fn(async url => {
    if (url.endsWith('data/items.json')) return old
    const value = url.endsWith('migration/items.json') ? [{id: 2, title: 'Новый', active: true}] :
      url.endsWith('filters.json') ? [{id:'all', title:'Все'}, {id:'new', title:'Новые'}, {id:'doing', title:'В работе'}] : []
    return {ok: true, json: async () => value}
  }))
  try {
    const store = useItems()
    const first = store.loadItems()
    await store.changeSource('migration/items.json')
    finishOld({ok: true, json: async () => [{id: 1, title: 'Старый'}]})
    await first
    expect(store.items.value[0].title).toBe('Новый')
  } finally { vi.unstubAllGlobals() }
})
