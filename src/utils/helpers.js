// Настраивает кнопку добавления в корзину в зависимости от наличия товара
export function checkIsAvailable(item, product) {
  const isAvailable = product.isAvailable;

  item.elements.cartButton.disabled = !isAvailable;

  if (!isAvailable) {
    item.elements.cartButton.textContent = 'Нет в наличии';
  } else {
    item.elements.cartButton.textContent = 'В корзину';
  }
}
