import { createCartItem } from './cartItem.js';

// Рендерит содержимое боковой корзины:
// список товаров, сообщение пустой корзины и итоговую стоимость
export function renderCart(products, cart) {
  const cartItemsContainer = document.querySelector('[data-cart-items]');
  const cartTotalCost = document.querySelector('.cart__total-value');
  const cartMessage = document.querySelector('.cart__message');

  cartItemsContainer.replaceChildren();
  cartMessage.textContent = '';

  if (cart.length === 0) {
    cartMessage.textContent = 'Корзина пуста';
    cartTotalCost.textContent = `0 ₽`;
    return;
  }

  let total = 0;

  cart.forEach((item) => {
    const product = products.find((product) => product.id === item.productId);

    // Если товар был удалён из данных, но остался в localStorage,
    // пропускаем его, чтобы корзина не падала
    if (!product) {
      return;
    }

    const price = product.price * item.quantity;

    total += price;

    const cartItem = createCartItem(product, item.quantity, price);
    cartItemsContainer.append(cartItem);
  });

  cartTotalCost.textContent = `${total} ₽`;
}
