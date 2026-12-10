import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import App from '../src/App.vue'
let wrapper, warn, error
const read = name => JSON.parse(readFileSync(`public/data/${name}`, 'utf8'))
beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async url => ({ok: true, json: async () => read(url.split('/data/')[1])})))
  warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  error = vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  wrapper?.unmount()
  expect(warn.mock.calls).toEqual([])
  expect(error.mock.calls).toEqual([])
  vi.restoreAllMocks(); vi.unstubAllGlobals()
})
async function start() { wrapper = mount(App); await flushPromises() }
describe('Компоненты менеджера задач', () => {
  it('сохраняет начальные счётчики, фильтрацию и поиск', async () => {
    await start()
    expect(wrapper.findAll('article.card')).toHaveLength(12)
    expect(wrapper.find('.counts').text()).toBe('Всего: 12 · Показано: 12 · Готово: 4')
    await wrapper.find('.filters select').setValue('done')
    expect(wrapper.findAll('article.card')).toHaveLength(4)
    await wrapper.find('.filters select').setValue('all')
    await wrapper.find('input[type="search"]').setValue(' ЗАДАЧА 12 ')
    expect(wrapper.findAll('article.card')).toHaveLength(1)
  })
  it('валидирует название, создаёт и удаляет запись через события', async () => {
    await start()
    await wrapper.find('form input').setValue('   ')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.find('#title-error').exists()).toBe(true)
    await wrapper.find('form input').setValue('<b>Новая задача</b>')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.findAll('article.card')).toHaveLength(13)
    expect(wrapper.findAll('article h2').at(-1).text()).toBe('<b>Новая задача</b>')
    expect(wrapper.findAll('article h2 b')).toHaveLength(0)
    await wrapper.findAll('article button').at(-1).trigger('click')
    expect(wrapper.findAll('article.card')).toHaveLength(12)
  })
  it('меняет статус и computed-счётчик без мутации исходного файла', async () => {
    await start(); await wrapper.find('article select').setValue('done')
    expect(wrapper.find('.counts').text()).toContain('Готово: 5')
    expect(read('items.json')[0].status).toBe('doing')
  })
  it('использует дополнительный dataset и граничные случаи', async () => {
    await start(); await wrapper.find('.migration select').setValue('migration/items.json'); await flushPromises()
    expect(wrapper.findAll('article.card')).toHaveLength(10)
    const buttons = wrapper.findAll('.migration .actions button')
    await buttons[0].trigger('click'); expect(wrapper.findAll('article.card')).toHaveLength(0)
    await buttons[1].trigger('click'); expect(wrapper.findAll('article.card')).toHaveLength(1)
    expect(wrapper.find('article h2').text()).toBe('Без статуса')
  })
  it('показывает четыре состояния и восстанавливается после ошибки HTTP', async () => {
    await start(); const buttons = wrapper.findAll('.scenarios button')
    await buttons[0].trigger('click'); expect(wrapper.text()).toContain('Загрузка задач…')
    await buttons[1].trigger('click'); expect(wrapper.text()).toContain('Test error')
    await buttons[2].trigger('click'); expect(wrapper.findAll('article.card')).toHaveLength(0)
    await buttons[3].trigger('click'); await flushPromises()
    expect(wrapper.findAll('article.card')).toHaveLength(12)
    fetch.mockResolvedValueOnce({ok: false})
    await buttons[3].trigger('click'); await flushPromises()
    expect(wrapper.text()).toContain('Не удалось загрузить данные.')
    await wrapper.find('section[role="alert"] button').trigger('click'); await flushPromises()
    expect(wrapper.findAll('article.card')).toHaveLength(12)
  })
  it('отображает broken_items отдельным источником', async () => {
    await start(); await wrapper.find('.migration select').setValue('quality/broken_items.json'); await flushPromises()
    expect(wrapper.findAll('article.card')).toHaveLength(3)
    expect(wrapper.findAll('article h2').map(item => item.text())).toEqual(['OK', 'Без названия', 'Без названия'])
  })
})
