// Применяет фильтры каталога к массиву товаров:
// наличие, избранное, поиск, цена, бренд и семейство аромата
export function applyCatalogFiltering(result, stateControls, favorites) {
  if (stateControls.onlyAvailable) {
    result = result.filter((item) => {
      return item.isAvailable === true;
    });
  }

  if (stateControls.onlyFavorites) {
    result = result.filter((item) => {
      return favorites.includes(item.id);
    });
  }

  if (stateControls.search) {
    const searchValue = stateControls.search.trim().toLowerCase();

    result = result.filter((item) => {
      const nameMatch = item.name.toLowerCase().includes(searchValue);
      const brandMatch = item.brand.toLowerCase().includes(searchValue);
      const notesMatch = item.notes.some((note) => {
        return note.toLowerCase().includes(searchValue);
      });

      return nameMatch || brandMatch || notesMatch;
    });
  }

  if (stateControls.priceFrom) {
    const priceFromValue = +stateControls.priceFrom;

    result = result.filter((item) => {
      return item.price >= priceFromValue;
    });
  }

  if (stateControls.priceTo) {
    const priceToValue = +stateControls.priceTo;

    result = result.filter((item) => {
      return item.price <= priceToValue;
    });
  }

  if (stateControls.brand) {
    const brandValue = stateControls.brand.trim().toLowerCase();

    result = result.filter((item) => {
      return item.brand.toLowerCase().includes(brandValue);
    });
  }

  if (stateControls.family) {
    const familyValue = stateControls.family.trim().toLowerCase();

    result = result.filter((item) => {
      return item.family.toLowerCase().includes(familyValue);
    });
  }

  return result;
}
