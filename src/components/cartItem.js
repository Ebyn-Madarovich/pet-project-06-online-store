import { cloneTemplate } from '../utils/domUtils.js';

// Создаёт DOM-элемент товара корзины из template
// и заполняет название, бренд, цену, количество и итоговую стоимость
export function createCartItem(product, quantity, totalPrice) {
  const templateId = 'cart-item-template';
  const cartItem = cloneTemplate(templateId);

  cartItem.elements.decreaseButton.dataset.id = product.id;
  cartItem.elements.increaseButton.dataset.id = product.id;
  cartItem.elements.removeButton.dataset.id = product.id;

  cartItem.elements.name.textContent = product.name;
  cartItem.elements.brand.textContent = product.brand;
  cartItem.elements.price.textContent = `${product.price} ₽`;
  cartItem.elements.quantity.textContent = quantity;
  cartItem.elements.total.textContent = `${totalPrice} ₽`;

  return cartItem.container;
}
