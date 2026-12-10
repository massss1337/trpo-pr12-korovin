import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { computed, ref } from 'vue'
import { normalizeItems, filterItems } from '../src/utils/items.js'

// Изолированные дефектные варианты из bug_cases.json; в рабочем интерфейсе они не используются.
const cases = JSON.parse(readFileSync('public/data/quality/bug_cases.json', 'utf8'))
const results = []
let calls = 0
const rows = normalizeItems([{id:1, title:'Один'}, {id:2, title:'Два'}])
function repeated() { calls++; return filterItems(rows, 'all', '') }
repeated(); repeated(); repeated()
assert.equal(calls, 3)
let fixedCalls = 0
const cached = computed(() => { fixedCalls++; return filterItems(rows, 'all', '') })
void cached.value; void cached.value; void cached.value
assert.equal(fixedCalls, 1)
results.push({id:'B01', before:'3 вызова фильтра за одно состояние', after:'1 вызов computed'})
const parent = ref([{id:1, title:'Один'}])
const childProp = parent.value[0]
childProp.title = 'Изменено ребёнком'
assert.equal(parent.value[0].title, 'Изменено ребёнком')
const independent = normalizeItems([{id:1, title:'Один'}])
const payload = {id:1, status:'done'}
const changed = independent.map(item => item.id === payload.id ? {...item, status:payload.status} : item)
assert.equal(independent[0].status, 'new')
assert.equal(changed[0].status, 'done')
results.push({id:'B02', before:'изменение вложенного prop меняет родительский объект', after:'событие и новая запись'})
const beforeIds = rows.map((item,index) => ({key:index, id:item.id}))
const afterIds = rows.slice(1).map((item,index) => ({key:index, id:item.id}))
assert.notEqual(beforeIds[0].id, afterIds[0].id)
assert.equal(beforeIds[0].key, afterIds[0].key)
results.push({id:'B03', before:'key=0 переходит от id=1 к id=2 после удаления', after:'key=item.id остаётся связан с записью'})
const broken = JSON.parse(readFileSync('public/data/quality/broken_items.json', 'utf8'))
assert.throws(() => broken.map(item => item.title.toLowerCase()))
assert.equal(normalizeItems(broken)[1].title, 'Без названия')
results.push({id:'B04', before:'TypeError при title.toLowerCase()', after:'нормализация и Без названия'})
assert.equal(results.length, cases.length)
console.log(JSON.stringify(results, null, 2))
