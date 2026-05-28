// Обновляет счётчик товаров в кнопке корзины в шапке
export function updateHeaderCartCount(cart) {
  const headerCart = document.querySelector('.header__cart-count');

  let counter = 0;

  cart.forEach((el) => {
    counter += el.quantity;
  });

  headerCart.textContent = counter;
}
