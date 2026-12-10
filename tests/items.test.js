import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { normalizeItems, filterItems } from '../src/utils/items.js'

const read = file => JSON.parse(readFileSync(`public/data/${file}`, 'utf8'))
describe('Нормализация и фильтрация', () => {
  it('обрабатывает каждый edge case из dataset №13', () => {
    for (const scenario of read('migration/edge_cases.json')) {
      const items = normalizeItems(scenario.items)
      expect(items).toHaveLength(scenario.items.length)
      for (const item of items) { expect(item.status).toBe('new'); expect(item.priority).toBe(1) }
    }
  })
  it('не падает на broken_items.json и заполняет пропущенные названия', () => {
    const result = normalizeItems(read('quality/broken_items.json'))
    expect(result.map(item => item.title)).toEqual(['OK', 'Без названия', 'Без названия'])
    expect(result.map(item => item.status)).toEqual(['doing', 'new', 'doing'])
  })
  it('отклоняет дубли ID и неправильный формат', () => {
    expect(() => normalizeItems([{id: 1}, {id: 1}])).toThrow()
    expect(() => normalizeItems(null)).toThrow()
    expect(() => normalizeItems([{id: -1}])).toThrow()
  })
  it('не мутирует входные объекты и использует устойчивые ID', () => {
    const source = Object.freeze([Object.freeze({id: 9, title: ' Девять ', active: true})])
    const result = normalizeItems(source)
    expect(result[0].id).toBe(9)
    expect(source[0].title).toBe(' Девять ')
    expect(result[0]).not.toBe(source[0])
  })
  it('фильтрует без учёта регистра, с правильным пустым результатом', () => {
    const items = normalizeItems(read('items.json'))
    expect(filterItems(items, 'done', '')).toHaveLength(4)
    expect(filterItems(items, 'all', ' ЗАДАЧА 12 ')).toHaveLength(1)
    expect(filterItems(items, 'all', 'несуществующая')).toHaveLength(0)
  })
})
