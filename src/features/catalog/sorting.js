// Сортирует массив товаров по выбранному значению формы:
// цене, рейтингу или названию
export function applyCatalogSorting(result, stateControls) {
  if (!stateControls.sort) {
    return result;
  }

  const sortValue = stateControls.sort.trim().toLowerCase();

  switch (sortValue) {
    case 'price-asc':
      return result.toSorted((a, b) => a.price - b.price);

    case 'price-desc':
      return result.toSorted((a, b) => b.price - a.price);

    case 'rating-desc':
      return result.toSorted((a, b) => b.rating - a.rating);

    case 'name-asc':
      return result.toSorted((a, b) => a.name.localeCompare(b.name));

    case 'default':
    default:
      return result;
  }
}
