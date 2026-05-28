import { cloneTemplate } from '../utils/domUtils.js';

// Рендерит кнопки страниц пагинации и отмечает активную страницу
export function renderPagination(paginationPages, currentPage, totalPages) {
  paginationPages.container.replaceChildren();

  for (let i = 1; i < totalPages + 1; i++) {
    const templateId = 'pagination-page-template';
    const paginationButton = cloneTemplate(templateId);

    paginationButton.elements.pageButton.textContent = i;
    paginationButton.elements.pageButton.dataset.page = i;

    if (i === currentPage) {
      paginationButton.elements.pageButton.classList.add('pagination__button_active');
    }

    paginationPages.container.append(paginationButton.container);
  }
}

// Обновляет состояние кнопок "Назад" и "Вперёд" в зависимости от текущей страницы
export function updatePaginationControls(pagination, currentPage, totalPages) {
  pagination.elements.prevButton.disabled = currentPage <= 1;
  pagination.elements.nextButton.disabled = currentPage >= totalPages;
}
