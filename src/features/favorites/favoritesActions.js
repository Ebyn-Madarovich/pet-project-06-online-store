// Переключает товар в избранном:
// если id товара уже есть в массиве, удаляет его
// если id нет, добавляет его
export function toggleFavorite(favorites, productId) {
  const index = favorites.indexOf(productId);

  if (index === -1) {
    favorites.push(productId);
  } else {
    favorites.splice(index, 1);
  }
}
