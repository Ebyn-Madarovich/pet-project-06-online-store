// Рассчитывает пагинацию каталога:
// количество страниц, безопасную текущую страницу и товары для отображения на текущей странице
export function applyCatalogPagination(result, currentPage, itemsPerPage) {
  const totalProductCards = result.length;
  const totalPages = Math.ceil(totalProductCards / itemsPerPage);

  let safeCurrentPage = currentPage;

  if (totalPages === 0) {
    safeCurrentPage = 1;
  } else if (safeCurrentPage > totalPages) {
    safeCurrentPage = totalPages;
  }

  const startIndex = (safeCurrentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;

  result = result.slice(startIndex, endIndex);

  return {
    result,
    totalPages,
    currentPage: safeCurrentPage,
  };
}
