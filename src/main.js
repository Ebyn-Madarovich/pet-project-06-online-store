import './styles/index.scss';

import { fetchProducts } from './api/productsApi.js';

//  ВАЛИДАЦИЯ  //
import { checkCheckout } from './validation/checkoutValidation.js';

//  ФИЧУРЫ  //
import { applyCatalogFiltering } from './features/catalog/filtering.js';
import { applyCatalogSorting } from './features/catalog/sorting.js';
import { applyCatalogPagination } from './features/catalog/pagination.js';

import { addToCart, clearCart, cartItemRemove } from './features/cart/cartActions.js';
import { toggleFavorite } from './features/favorites/favoritesActions.js';

//  КОМПОНЕНТЫ  //
import { renderPagination, updatePaginationControls } from './components/pagination.js';
import { updateHeaderCartCount } from './components/headerCartButton.js';
import { renderCart } from './components/cart.js';
import { renderProducts } from './components/productList.js';
import { openCart, closeCart } from './components/cartPanel.js';
import { openProductModal, closeProductModal } from './components/productModal.js';
import { openCheckoutModal, closeCheckoutModal } from './components/checkoutModal.js';

//  УТИЛИТЫ  //
import { initContainer } from './utils/domUtils.js';
import { collectState } from './utils/utils.js';
import { saveCart, loadCart, saveFavorites, loadFavorites } from './utils/storage.js';

// ===================================//
// #region  ДАННЫЕ И СОСТОЯНИЕ ПРИЛОЖЕНИЯ

const products = await fetchProducts();
const cart = loadCart();
const favorites = loadFavorites();

const itemsPerPage = 9;
let currentPage = 1;
let totalPages = 1;

console.table(products);
// #endregion  ДАННЫЕ И СОСТОЯНИЕ ПРИЛОЖЕНИЯ

// ===================================//
// #region  DOM ЭЛЕМЕНТЫ

// -----------------------------------//
// #region  ОСНОВНЫЕ Dom КОНТЕЙНЕРЫ  //
const productCardsContainer = document.querySelector('[data-products]');
const asideCart = initContainer('[data-cart]');

const productModal = initContainer('[data-product-modal]');
const checkoutModal = initContainer('[data-checkout-modal]');

const catalogControls = initContainer('[data-catalog-controls]');
const pagination = initContainer('[data-pagination]');
const paginationPages = initContainer('[data-pagination-pages]');
// #endregion

// -----------------------------------//
// #region СПЕЦИАЛЬНЫЕ Dom ЭЛЕМЕНТЫ  //

const cartOverlay = document.querySelector('.cart-overlay');
const cartMessage = document.querySelector('.cart__message');

const cartOpenButtonHeader = document.querySelector('.header__cart-button');

const catalogEmptyMessage = document.querySelector('.catalog__empty');
// #endregion

// #endregion  DOM ЭЛЕМЕНТЫ

// ===================================//
//  ОСНОВНАЯ ФУНКЦИЯ
// Собирает состояние формы каталога, применяет фильтрацию, сортировку и пагинацию,
// затем обновляет UI каталога: карточки товаров, пагинацию и сообщение пустого результата.
function renderCatalog() {
  // stateControls = {search: '', family: '', sort: '', onlyAvailable:'', onlyFavorites:'', brand:'', priceFrom:'', priceTo:''}
  const stateControls = collectState(catalogControls.container);

  let result = products;

  result = applyCatalogFiltering(result, stateControls, favorites);
  result = applyCatalogSorting(result, stateControls);

  const paginationResult = applyCatalogPagination(result, currentPage, itemsPerPage);

  result = paginationResult.result;

  currentPage = paginationResult.currentPage;
  totalPages = paginationResult.totalPages;

  renderPagination(paginationPages, currentPage, totalPages);
  updatePaginationControls(pagination, currentPage, totalPages);

  if (totalPages <= 1) {
    pagination.container.classList.add('hidden');
  } else if (totalPages > 1) {
    pagination.container.classList.remove('hidden');
  }

  if (result.length === 0) {
    catalogEmptyMessage.classList.remove('hidden');
  } else {
    catalogEmptyMessage.classList.add('hidden');
  }
  renderProducts(result, favorites);
}

// ===================================//
// #region СОБЫТИЯ

// -----------------------------------//
//  ==== Контейнеры ====  //

// Обрабатывает действия внутри боковой корзины:
// закрытие корзины, очистку корзины, открытие checkout модалки, увеличение/уменьшение количества товара и удаление товара
asideCart.container.addEventListener('click', (e) => {
  const targetButton = e.target.closest('[data-action]');
  if (!targetButton) return;

  const action = targetButton.dataset.action;

  if (action === 'close-cart') {
    closeCart();
    return;
  }

  if (action === 'clear-cart') {
    clearCart(cart);
    saveCart(cart);
    renderCart(products, cart);
    updateHeaderCartCount(cart);
    return;
  }

  if (action === 'open-checkout') {
    if (cart.length === 0) {
      cartMessage.textContent = 'Сначала добавьте товары в корзину';
      return;
    }

    closeCart();
    openCheckoutModal(checkoutModal);
    return;
  }

  // ищем productId только сейчас. тк у предыдущих кнопок с action нет такого атрибута, в таком случае сработала бы защита if (!cartItem) return
  const productId = +targetButton.dataset.id;
  const cartItem = cart.find((item) => item.productId === productId);
  if (!cartItem) return;

  switch (action) {
    case 'decrease-cart-item': // Обрабатывает клики внутри корзины: увеличить, уменьшить или удалить товар
      if (cartItem.quantity > 1) {
        cartItem.quantity--;
      } else {
        cartItemRemove(cart, productId);
      }
      break;
    case 'increase-cart-item': // Обрабатывает клики внутри корзины: увеличить, уменьшить или удалить товар
      cartItem.quantity++;
      break;
    case 'remove-cart-item': // Обрабатывает клики внутри корзины: увеличить, уменьшить или удалить товар
      cartItemRemove(cart, productId);
      break;
  }
  saveCart(cart);
  renderCart(products, cart);
  updateHeaderCartCount(cart);
});

// Обрабатывает клики по карточкам товаров:
// добавление/удаление из избранного, открытие модалки товара и добавление товара в корзину
productCardsContainer.addEventListener('click', (e) => {
  const targetButton = e.target.closest('[data-action]');
  if (!targetButton) return;
  const action = targetButton.dataset.action;
  const productId = +targetButton.dataset.id;
  const product = products.find((product) => {
    return product.id === productId;
  });

  switch (action) {
    case 'toggle-favorite':
      toggleFavorite(favorites, productId);
      saveFavorites(favorites);

      const isOnlyFavoritesFilterActive = catalogControls.container.elements.onlyFavorites.checked;

      if (isOnlyFavoritesFilterActive) {
        renderCatalog();
        return;
      }

      targetButton.classList.toggle(
        'product-card__favorite-button_active',
        favorites.includes(productId)
      );
      break;

    case 'open-product':
      openProductModal(productModal, product);
      break;
    case 'add-to-cart':
      if (!product.isAvailable) {
        return;
      }
      addToCart(cart, productId);
      updateHeaderCartCount(cart);
      saveCart(cart);
      renderCart(products, cart);
      openCart();
      break;
  }
});

// Обновляет каталог при вводе текста в поля формы и сбрасывает пагинацию на первую страницу
catalogControls.container.addEventListener('input', () => {
  currentPage = 1;
  renderCatalog();
});
// Обновляет каталог при изменении select/checkbox-фильтров и сбрасывает пагинацию на первую страницу
catalogControls.container.addEventListener('change', () => {
  currentPage = 1;
  renderCatalog();
});
// Обновляет каталог после сброса формы и сбрасывает пагинацию на первую страницу
catalogControls.container.addEventListener('reset', () => {
  currentPage = 1;
  setTimeout(renderCatalog, 0);
});

// Обрабатывает действия внутри модалки товара: закрытие модалки и добавление текущего товара в корзину
productModal.container.addEventListener('click', (e) => {
  const targetButton = e.target.closest('[data-action]');
  if (!targetButton) return;

  const productId = +targetButton.dataset.id;

  const action = targetButton.dataset.action;

  const product = products.find((product) => {
    return product.id === productId;
  });

  switch (action) {
    case 'close-product-modal':
      closeProductModal(productModal);
      break;
    case 'add-to-cart-from-modal':
      if (!product.isAvailable) {
        return;
      }
      addToCart(cart, productId);
      updateHeaderCartCount(cart);
      saveCart(cart);
      renderCart(products, cart);
      closeProductModal(productModal);
      openCart();
      break;
  }
});

// Обрабатывает клики внутри модалки оформления заказа
checkoutModal.container.addEventListener('click', (e) => {
  const targetButton = e.target.closest('[data-action]');
  if (!targetButton) return;

  const action = targetButton.dataset.action;

  switch (action) {
    case 'close-checkout':
      closeCheckoutModal(checkoutModal);
      break;
  }
});

// Обрабатывает отправку формы оформления заказа:
// собирает данные формы, валидирует их, показывает ошибки, при успешной отправке очищает корзину и обновляет UI
checkoutModal.elements.form.addEventListener('submit', (e) => {
  e.preventDefault();

  const orderState = collectState(checkoutModal.elements.form);
  orderState.customerName = orderState.customerName.trim();
  orderState.phone = orderState.phone.trim();
  orderState.email = orderState.email.trim();
  orderState.comment = orderState.comment.trim();

  if (!orderState.email) {
    delete orderState.email;
  }

  if (!orderState.comment) {
    delete orderState.comment;
  }

  const result = checkCheckout(orderState);

  checkoutModal.container.querySelectorAll('.checkout-modal__error').forEach((errorElement) => {
    errorElement.textContent = '';
    errorElement.classList.add('hidden');
  });

  checkoutModal.elements.message.textContent = '';
  checkoutModal.elements.message.classList.add('hidden');

  if (result === true) {
    console.log('Форма успешно отправлена!', orderState);
    checkoutModal.elements.message.textContent =
      'Заказ успешно оформлен. Мы свяжемся с вами по телефону.';
    checkoutModal.elements.message.classList.remove('hidden');
    clearCart(cart);
    saveCart(cart);
    renderCart(products, cart);
    updateHeaderCartCount(cart);

    checkoutModal.elements.form.reset();
  } else {
    result.forEach((err) => {
      const el = checkoutModal.elements[`${err.field}Error`];

      if (el) {
        el.textContent = err.message;
        el.classList.remove('hidden');
      }
    });
  }
});

// Обрабатывает клики по пагинации:
// переход на конкретную страницу, предыдущую страницу или следующую страницу
pagination.container.addEventListener('click', (e) => {
  const targetButton = e.target.closest('[data-action]');
  if (!targetButton) return;

  const action = targetButton.dataset.action;

  switch (action) {
    case 'set-page':
      const buttonPage = +targetButton.dataset.page;
      currentPage = buttonPage;
      renderCatalog();
      break;
    case 'prev-page':
      if (currentPage > 1) {
        --currentPage;
        renderCatalog();
      }
      break;
    case 'next-page':
      if (currentPage < totalPages) {
        ++currentPage;
        renderCatalog();
      }
      break;
  }
});

// -----------------------------------//
//  ==== Кнопки ====  //

// Открывает боковую корзину по клику на кнопку в шапке
cartOpenButtonHeader.addEventListener('click', () => {
  openCart();
});

// Закрывает модально окно по при нажатии на клавишу Escape
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (productModal.container.classList.contains('hidden')) return;

  closeProductModal(productModal);
});

// Закрывает корзину по клику на затемнённый фон
cartOverlay.addEventListener('click', () => {
  closeCart();
});

// #endregion  СОБЫТИЯ

async function initApp() {
  try {
    const products = await fetchProducts();

    renderCart(products, cart);
    updateHeaderCartCount(cart);
    renderCatalog();
  } catch (error) {
    console.error(error);
    catalogEmptyMessage.textContent = 'Не удалось загрузить товары. Попробуйте обновить страницу.';
    catalogEmptyMessage.classList.remove('hidden');
  }
}

initApp();
