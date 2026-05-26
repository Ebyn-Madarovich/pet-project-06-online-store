# Noir Essence - Vite проект

## Команды проекта

| Команда | Описание |
|---------|----------|
| `npm run dev` | Запуск dev-сервера Vite |
| `npm run build` | Сборка проекта для production |
| `npm run preview` | Предпросмотр собранного проекта |
| `npm run format` | Форматирование кода через Prettier |
| `npm run format:check` | Проверка форматирования без изменений |
| `npm run lint:css` | Проверка SCSS через Stylelint |
| `npm run lint:css:fix` | Автоисправление ошибок SCSS |

---

## Конфигурация Prettier (`.prettierrc`)

```json
{
  "semi": false,              // Убирает точки с запятой в конце строк
  "singleQuote": true,        // Использует одинарные кавычки вместо двойных
  "printWidth": 100,          // Переносит строки длиннее 100 символов
  "tabWidth": 2,              // Отступ = 2 пробела
  "useTabs": false,           // Использует пробелы вместо табов
  "trailingComma": "es5"      // Ставит запятую у последнего элемента массива/объекта
}

---

## Конфигурация Stylelint (`.stylelintrc.json`)

```json
{
  "extends": [
    "stylelint-config-standard-scss",    // Базовые правила для SCSS
    "stylelint-config-prettier"          // Отключает правила, которые конфликтуют с Prettier
  ],
  "rules": {
    "selector-class-pattern": null,              // Отключает проверку имен классов
    "scss/dollar-variable-pattern": null,        // Отключает проверку имен переменных SCSS
    "max-nesting-depth": 5,                      // Запрещает вложенность глубже 5 уровней
    "no-duplicate-selectors": true,              // Запрещает дублирование селекторов
    "declaration-no-important": null,            // Разрешает использовать !important
  }
}



## Соглашение по CSS-классам и JS-хукам

В проекте разделяются атрибуты для стилей, JavaScript и форм:

- `class` — только для CSS-стилей и БЭМ-структуры.
- `data-action` — для кнопок и элементов, по которым JS понимает действие.
- `data-id` — для связи DOM-элемента с id товара.
- `data-name` — для внутренних элементов шаблонов и контейнеров, которые собираются через `cloneTemplate()` или `initContainer()`.
- `data-*` — для крупных JS-контейнеров или отдельных элементов, которые JS ищет напрямую.
- `name` — для полей формы, чтобы `FormData` мог собрать состояние формы.

Главное правило: если элемент нужен только для внешнего вида — используем `class`. Если элемент нужен JavaScript — добавляем подходящий `data-*` атрибут.