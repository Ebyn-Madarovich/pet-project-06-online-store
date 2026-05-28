// Клонирует template по id и собирает внутренние элементы с data-name
export function cloneTemplate(templateId) {
  // Находим шаблон в документе по его ID
  const template = document.getElementById(templateId);

  if (!template) {
    throw new Error(`Template with id "${templateId}" not found`);
  }

  // Клонируем первый дочерний элемент шаблона вместе со всеми его потомками
  const container = template.content.firstElementChild.cloneNode(true);

  // Находим все элементы с атрибутом data-name и создаем объект,
  // где ключами являются значения data-name, а значениями - сами элементы
  const elements = Array.from(container.querySelectorAll('[data-name]')).reduce((acc, el) => {
    acc[el.dataset.name] = el;
    return acc;
  }, {});

  // Возвращаем объект с контейнером (клоном шаблона) и именованными элементами
  return {
    container,
    elements,
  };
}

// Находит DOM-контейнер по селектору и собирает его внутренние элементы с data-name
export function initContainer(containerSelector) {
  const container = document.querySelector(containerSelector);

  if (!container) {
    throw new Error(`Container "${containerSelector}" not found`);
  }

  const elements = Array.from(container.querySelectorAll('[data-name]')).reduce((acc, element) => {
    acc[element.dataset.name] = element;
    return acc;
  }, {});

  return {
    container,
    elements,
  };
}
