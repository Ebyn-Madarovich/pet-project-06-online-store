# Noir Essence — заметки по проекту

Учебный Vite-проект мини-магазина парфюмерии на vanilla JavaScript.

Этот файл — техническая памятка по командам, структуре проекта, соглашениям и текущему процессу работы.

---

## Команды проекта

| Команда                   | Описание                                                        |
| ------------------------- | --------------------------------------------------------------- |
| `npm run dev`             | Запуск dev-сервера Vite                                         |
| `npm run build`           | Сборка проекта для production                                   |
| `npm run preview`         | Предпросмотр production-сборки локально                         |
| `npm run format`          | Форматирование файлов через Prettier                            |
| `npm run format:check`    | Проверка форматирования без изменений                           |
| `npm run lint:css`        | Проверка SCSS через Stylelint                                   |
| `npm run lint:css:fix`    | Автоисправление доступных ошибок SCSS                           |
| `npm run export:products` | Генерация `public/data/products.json` из `src/data/products.js` |

---

## Рабочий порядок перед сборкой

Если менялись данные товаров в файле:

```txt
src/data/products.js
```

сначала нужно обновить JSON-файл:

```bash
npm run export:products
```

После этого можно запускать стандартную проверку проекта:

```bash
npm run format
npm run format:check
npm run lint:css
npm run build
```

Команда `npm run build` сама не запускает `export:products`, поэтому генерацию JSON нужно выполнять отдельно.

---

## Как устроены данные товаров

Основной файл, в котором редактируются товары:

```txt
src/data/products.js
```

Из него командой:

```bash
npm run export:products
```

создаётся файл:

```txt
public/data/products.json
```

Именно этот JSON загружается на сайте через `fetch`:

```txt
/data/products.json
```

При сборке Vite копирует данные из `public/` в `dist/`, поэтому после `npm run build` появляется:

```txt
dist/data/products.json
```

Итоговая цепочка:

```txt
src/data/products.js
        ↓ npm run export:products
public/data/products.json
        ↓ npm run build
dist/data/products.json
```

---

## Демо и данные на сервере

Текущий сайт может быть доступен по IP или домену:

```txt
http://<SERVER_IP>/
```

или:

```txt
https://<DOMAIN>/
```

JSON с товарами:

```txt
http://<SERVER_IP>/data/products.json
```

или:

```txt
https://<DOMAIN>/data/products.json
```

На VPS используется следующая структура:

```txt
/var/www/noir-essence-site  — собранный сайт из dist
/var/www/noir-essence-api   — данные и изображения
```

Сайт отдаётся через Nginx.

После настройки DNS и HTTPS сайт должен открываться через домен.

---

## Деплой обновлённой версии

Перед деплоем локально выполнить:

```bash
npm run export:products
npm run format
npm run format:check
npm run lint:css
npm run build
```

Затем залить свежую сборку на сервер:

```bash
scp -r dist/* <SSH_USER>@<SERVER_IP>:/var/www/noir-essence-site/
```

Если менялись товары, дополнительно обновить JSON в API-папке:

```bash
scp dist/data/products.json <SSH_USER>@<SERVER_IP>:/var/www/noir-essence-api/data/products.json
```

После этого на сервере проверить Nginx:

```bash
ssh <SSH_USER>@<SERVER_IP>
nginx -t
systemctl reload nginx
exit
```

---

## Конфигурация Prettier

Prettier используется для автоматического форматирования HTML, SCSS, CSS, JS и JSON.

Текущая логика форматирования:

```json
{
  "semi": true,
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "trailingComma": "es5"
}
```

Основные правила:

- точки с запятой сохраняются;
- используются одинарные кавычки;
- отступ — 2 пробела;
- длинные строки автоматически переносятся;
- форматирование запускается командой `npm run format`.

---

## Конфигурация Stylelint

Stylelint используется для проверки SCSS-файлов.

Команда проверки:

```bash
npm run lint:css
```

Команда автоисправления:

```bash
npm run lint:css:fix
```

Stylelint помогает ловить:

- ошибки в SCSS;
- дублирующиеся свойства;
- неправильный порядок или синтаксис;
- проблемы со стилем написания кода.

---

## Соглашение по CSS-классам и JS-хукам

В проекте разделяются атрибуты для стилей, JavaScript и форм.

### `class`

Используется для CSS-стилей и БЭМ-структуры.

Пример:

```html
<button class="product-card__button">В корзину</button>
```

### `data-action`

Используется для кнопок и элементов, по которым JavaScript понимает действие.

Пример:

```html
<button data-action="add-to-cart">В корзину</button>
```

### `data-id`

Используется для связи DOM-элемента с id товара.

Пример:

```html
<article data-id="12"></article>
```

### `data-name`

Используется для внутренних элементов шаблонов и компонентов, которые собираются через `cloneTemplate()` или `initContainer()`.

Пример:

```html
<h3 data-name="title"></h3>
```

### `data-*`

Используется для крупных JS-контейнеров или отдельных элементов, которые JavaScript ищет напрямую.

Пример:

```html
<ul data-products-list></ul>
```

### `name`

Используется для полей формы, чтобы `FormData` мог собрать данные формы.

Пример:

```html
<input name="phone" />
```

Главное правило:

```txt
Если элемент нужен только для внешнего вида — используем class.
Если элемент нужен JavaScript — добавляем подходящий data-* атрибут.
Если элемент является полем формы — используем name.
```

---

## Архитектурный подход

В проекте используется смешанный подход:

```txt
features/    — логика фич и работа с данными
components/  — UI, рендер и работа с DOM
utils/       — общие вспомогательные функции
api/         — загрузка данных
validation/  — валидация формы
main.js      — точка входа и координатор приложения
```

---

## `features/`

Папка используется для логики конкретных частей приложения.

Примеры:

```txt
src/features/cart/
src/features/catalog/
src/features/favorites/
```

Здесь находится логика:

- добавления товара в корзину;
- изменения количества товара;
- очистки корзины;
- добавления и удаления из избранного;
- фильтрации каталога;
- сортировки каталога;
- пагинации каталога.

---

## `components/`

Папка используется для кода, который отвечает за интерфейс.

Примеры:

```txt
src/components/productCard.js
src/components/productList.js
src/components/cart.js
src/components/productModal.js
src/components/checkoutModal.js
```

Здесь находится код, который:

- создаёт DOM-элементы;
- клонирует шаблоны;
- заполняет карточки товаров;
- обновляет корзину;
- открывает и закрывает модальные окна;
- обновляет визуальное состояние интерфейса.

---

## `api/`

Папка используется для загрузки данных.

Сейчас товары загружаются из JSON-файла:

```txt
/data/products.json
```

Файл:

```txt
src/api/productsApi.js
```

отвечает за получение товаров через `fetch`.

---

## `utils/`

Папка используется для общих вспомогательных функций.

Примеры:

```txt
src/utils/domUtils.js
src/utils/storage.js
src/utils/helpers.js
```

Здесь находятся функции, которые не относятся к одной конкретной фиче.

Например:

- работа с `localStorage`;
- получение DOM-элементов;
- клонирование шаблонов;
- форматирование или вспомогательные проверки.

---

## `validation/`

Папка используется для логики валидации формы заказа.

Пример:

```txt
src/validation/checkoutValidation.js
```

Здесь находится проверка полей формы оформления заказа.

---

## `main.js`

`main.js` — точка входа приложения.

Он связывает вместе:

- загруженные товары;
- состояние корзины;
- состояние избранного;
- фильтры;
- сортировку;
- пагинацию;
- модальные окна;
- форму заказа;
- обработчики событий.

Сейчас `main.js` остаётся главным координатором приложения. В будущем его можно постепенно разгружать, вынося отдельные части в инициализаторы компонентов.

---

## Текущая схема работы каталога

Сейчас каталог работает локально:

```txt
products
  ↓
фильтрация
  ↓
сортировка
  ↓
пагинация
  ↓
рендер карточек
```

В будущем проект можно приблизить к API/query-архитектуре:

```txt
state
  ↓
query object
  ↓
api.getProducts(query)
  ↓
render
```

---
