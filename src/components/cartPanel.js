import { initContainer } from '../utils/domUtils.js';

const asideCart = initContainer('[data-cart]');
const cartOverlay = document.querySelector('.cart-overlay');

// Открывает боковую панель корзины и блокирует прокрутку страницы
export function openCart() {
  asideCart.container.classList.add('cart_opened');
  cartOverlay.classList.add('cart-overlay_visible');
  document.body.classList.add('page_locked');
}

// Закрывает боковую панель корзины и возвращает прокрутку страницы
export function closeCart() {
  asideCart.container.classList.remove('cart_opened');
  cartOverlay.classList.remove('cart-overlay_visible');
  document.body.classList.remove('page_locked');
}
