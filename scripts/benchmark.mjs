import { readFileSync, writeFileSync } from 'node:fs'
import { performance } from 'node:perf_hooks'
import { computed, ref } from 'vue'
import { normalizeItems, filterItems } from '../src/utils/items.js'
import { filterItems as baselineFilter } from './baseline-items.js'

const cases = JSON.parse(readFileSync('public/data/quality/performance_cases.json', 'utf8'))
const size = cases.find(item => item.case === 'filter_1000').items
const switches = cases.find(item => item.case === 'rapid_filter_switch').switches
const rows = normalizeItems(Array.from({length:size}, (_,i) => ({id:i+1, title:`Задача ${i+1}`, status:i%2 ? 'done' : 'new'})))
const samples = 15
function measure(switchCount, optimized) {
  let calls = 0
  let result = 0
  const query = ref('')
  const select = () => { calls++; return (optimized ? filterItems : baselineFilter)(rows, 'all', query.value) }
  const visible = computed(select)
  const start = performance.now()
  for (let index = 0; index < switchCount; index++) {
    query.value = String(index % 10)
    // Три чтения одного результата: список, количество и проверка пустоты.
    result += visible.value.length
    result += visible.value.length
    result += Number(visible.value.length === 0)
  }
  return {ms:performance.now()-start, calls, checksum:result}
}
function median(values) { return [...values].sort((a,b)=>a-b)[Math.floor(values.length/2)] }
const results = []
for (const [name,count] of [['filter_1000',1], ['rapid_filter_switch',switches]]) {
  const before = [], after = []
  for (let warmup = 0; warmup < 5; warmup++) { measure(count,false); measure(count,true) }
  for (let i=0;i<samples;i++) { before.push(measure(count,false)); after.push(measure(count,true)) }
  if (before[0].checksum !== after[0].checksum) throw new Error('Результаты фильтрации различаются')
  results.push({case:name, items:size, switches:count, before_ms:median(before.map(x=>x.ms)), after_ms:median(after.map(x=>x.ms)), before_calls:before[0].calls, after_calls:after[0].calls})
}
const report = {method:'Node performance.now, 5 прогревов, медиана 15 измерений. До — filterItems из №13 (снимок scripts/baseline-items.js), после — версия №14 с предвычисленным searchTitle. В обеих версиях computed, три чтения результата. Измеряется вычисление фильтра без DOM и сети; нормализация данных вне измеряемого участка.', node:process.version, results}
writeFileSync('docs/performance-results.json',JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify(report,null,2))
