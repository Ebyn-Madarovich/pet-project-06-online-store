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