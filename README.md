# Практическая работа №12. Vue 3 — Options API

Менеджер задач с созданием, удалением, сменой статуса, поиском и фильтрацией. Vue 3, JavaScript, Vite, HTML, CSS. PHP-файлы не используются.

## Подготовка проекта

Каркас подготовлен официальным инструментом create-vue:

```bash
npm create vue@3.24.0 -- --default trpo-pr12-korovin
```

После создания каркас упрощён до JavaScript и компонентов Options API. В готовом архиве повторять команду создания не нужно.

## Запуск

Требуется Node.js `^22.18.0 || >=24.12.0` и npm. Команды выполняются в папке с package.json.

```bash
npm install
npm run dev
```

Адрес: http://127.0.0.1:8012/.
Остановка сервера: Control + C.

## Сборка

```bash
npm run build
npm run preview
```

Перед preview нужно остановить dev-сервер: оба используют порт 8012. Папка dist содержит готовую сборку и не добавляется в Git. package-lock.json сохраняет точные версии зависимостей. Для установки строго по нему можно использовать `npm ci`.

## Исходные данные

- public/data/items.json — 12 исходных задач: id, title, status, priority.
- public/data/filters.json — названия фильтров и допустимых статусов.
- public/data/ui_states.json — сценарии loading, error, empty и success.

При mounted App загружает три JSON-файла через fetch. Выбран fetch, чтобы наблюдать загрузку и обрабатывать настоящие ошибки HTTP. Проверяются response.ok и формат массива. Весь dataset реально используется.

Кнопки в блоке «Проверка состояний интерфейса» строятся по ui_states.json. Loading остаётся видимым до выбора другого сценария. Error показывает сообщение Test error из файла. Empty очищает список. Success («Обычный список») сбрасывает поиск и фильтр и заново загружает исходные данные.

## Компоненты

| Компонент | Ответственность |
|---|---|
| App | Загружает данные, владеет массивом задач, изменяет его и вычисляет отфильтрованный список |
| FilterPanel | Показывает фильтр и поиск, сообщает о новых значениях |
| ItemList | Получает готовый список и передаёт данные каждой карточке |
| ItemCard | Показывает задачу, сообщает ID удаляемой задачи или новый статус |
| ItemForm | Проверяет название и отправляет значения новой задачи |

## Options API на примере проекта

| Элемент | Применение |
|---|---|
| data | items, filter, query, loading, error и nextId в App; поля формы и titleError в ItemForm |
| computed | visibleItems фильтрует задачи; visibleCount, totalCount и doneCount вычисляют счётчики; statuses исключает all |
| methods | loadItems, createItem, removeItem, changeStatus и showScenario в App; submit в форме |
| props | App передаёт items и statuses в ItemList, а ItemList передаёт item в ItemCard |
| emits | remove и change-status идут от карточки через список в App; create приходит из формы |
| mounted | Один раз вызывает loadItems после создания интерфейса |

Поток данных: `JSON → App → props → ItemList → ItemCard`. Событие возвращается вверх: `ItemCard → emit → ItemList → emit → App`. Дочерние компоненты не меняют props. Новые задачи получают возрастающие уникальные ID. v-for использует id как key, а не индекс.

## Проверка

Чек-лист из десяти проверок: [docs/checks.md](docs/checks.md).

В DevTools Console после обычных действий не должно быть предупреждений Vue. В Network видны запросы к трём JSON-файлам. Для реальной ошибки сети можно включить Offline и повторить загрузку, затем выключить Offline и нажать «Повторить загрузку».

Если установлены Vue Devtools, нужно открыть дерево компонентов, выбрать App, изменить фильтр и проверить изменение filter и visibleItems. В ItemList и ItemCard можно увидеть переданные props. Расширение не требуется для запуска приложения.

## Ограничения

Изменения живут только в памяти браузера: обновление страницы возвращает dataset. При включении демонстрационного пустого состояния и повторной загрузке список также сбрасывается. Серверное хранилище, учётные записи и сохранение в localStorage в №12 не реализуются.

## Следующие работы

№13 выполняется в ветке composition-api от версии №12. №14 — в ветке quality от готовой №13. Options API версия сохраняется в main и теге pr12. Погодный проект №15 будет отдельным приложением.

## Источники

- https://vuejs.org/guide/quick-start.html
- https://vuejs.org/guide/essentials/reactivity-fundamentals.html
- https://vuejs.org/guide/components/props.html
- https://vuejs.org/guide/components/events.html
