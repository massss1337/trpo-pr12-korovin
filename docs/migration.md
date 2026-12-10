# Соответствие migration_map.csv

| Строка карты | №12 | №13 |
|---|---|---|
| data → ref / reactive | App.data: items, filter, query | ref в useItems |
| computed → computed | visibleItems, doneCount | computed в useItems |
| methods → functions | loadItems, removeItem | функции useItems |
| mounted → onMounted | mounted вызывает loadItems | onMounted(loadItems) в App |
| props → defineProps | props в ItemCard | defineProps в script setup |
| emits → defineEmits | emits в ItemCard | defineEmits в script setup |

Карта взята из public/data/migration/migration_map.csv. В скриптах ref читаются через .value, в шаблонах Vue разворачивает их автоматически. Composable объединяет данные, загрузку и операции со списком, ничего не знает о HTML. App связывает эту логику с компонентами, а не содержит все функции в одном setup.

## Источники и граничные случаи

По умолчанию загружаются исходные 12 задач, чтобы сравнить работу двух веток. Дополнительный items.json №13 доступен в выборе источника: 10 элементов с полем active. При нормализации active=true становится doing, active=false — new, отсутствующий priority становится 1. Исходные JSON не изменены.

Кнопки раздела миграции читаются из edge_cases.json. empty_list даёт пустой список; missing_optional выводит одну задачу «Без статуса» со статусом new и приоритетом 1. Название и ID обязательны. Дублированный или неверный ID даёт контролируемую ошибку.

## Сравнение поведения

Начальное состояние в обеих ветках: 12 задач, 4 готовые. Фильтр done даёт 4 записи, поиск «Задача 12» — одну. Пустое название отклоняется; создание, удаление и смена статуса работают через события. Все четыре сценария ui_states сохранены. Изменения живут в памяти до перезагрузки.
