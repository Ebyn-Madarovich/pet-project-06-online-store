import './styles/index.scss';

import { dataset } from './data/products.js';

import { cloneTemplate, initContainer } from './utils/domUtils.js';
import { processFormData, collectState } from './utils/utils.js';

import { saveCart, loadCart, saveFavorites, loadFavorites } from './utils/storage.js';

// ====================================/

console.log('Noir Essence project started');

// ===================================//
const products = dataset;
const cart = loadCart();
const favorites = loadFavorites();
let currentPage = 1;
const itemsPerPage = 9;
let totalPages = 1;
console.log('Корзина Cart', cart);
console.table(products);
// ===================================//

// -----------------------------------//
//  ОСНОВНЫЕ КОНТЕЙНЕРЫ  //
const productCardsContainer = document.querySelector('[data-products]');
const cartItemsContainer = document.querySelector('[data-cart-items]');

const asideCart = initContainer('[data-cart]');
const productModal = initContainer('[data-product-modal]');

const catalogControls = initContainer('[data-catalog-controls]');
const pagination = initContainer('[data-pagination]');
const paginationPages = initContainer('[data-pagination-pages]');

// -----------------------------------//

// -----------------------------------//
//  КОРЗИНА  //
const cartOverlay = document.querySelector('.cart-overlay');
const cartTotalCost = document.querySelector('.cart__total-value');
const cartMessage = document.querySelector('.cart__message');

const cartOpenButtonHeader = document.querySelector('.header__cart-button');
// -----------------------------------//

// -----------------------------------//
//  ФОРМЫ-КАТАЛОГ  //
const catalogEmptyMessage = document.querySelector('.catalog__empty');
// -----------------------------------//

// ---- CREATE BY TEMPLATE ---- //

// создает и заполняет карточку товара
function createProductCard(product) {
  const templateId = 'product-card-template';
  const card = cloneTemplate(templateId);

  card.elements.detailsButton.dataset.id = product.id;
  card.elements.cartButton.dataset.id = product.id;
  card.elements.favoriteButton.dataset.id = product.id;

  checkIsAvailable(card, product);

  card.elements.brand.textContent = product.brand;
  card.elements.description.textContent = product.description;
  card.elements.family.textContent = product.family;
  card.elements.image.textContent = product.image;
  card.elements.name.textContent = product.name;
  card.elements.price.textContent = `${product.price} ₽`;
  card.elements.rating.textContent = product.rating;
  card.elements.volume.textContent = product.volume;

  if (favorites.includes(product.id)) {
    card.elements.favoriteButton.classList.add('product-card__favorite-button_active');
  } else {
    card.elements.favoriteButton.classList.remove('product-card__favorite-button_active');
  }

  return card.container;
}

// создает и заполняет карточку товара для корзины
function createCartItem(product, quantity, totalPrice) {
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

// -----------------------------------//
//  RENDER  //

// отрисовывает карточки с товарами в каталог по массиву products
function renderProducts(products) {
  productCardsContainer.replaceChildren();
  products.forEach((product) => {
    productCardsContainer.append(createProductCard(product));
  });
}

// отрисовывает товары внутри корзины боковой панели по массиву cart
function renderCart(products, cart) {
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
    const price = product.price * item.quantity;
    total += price;
    const cartItem = createCartItem(product, item.quantity, price);
    cartItemsContainer.append(cartItem);
  });
  cartTotalCost.textContent = `${total} ₽`;
}

// -----------------------------------//
//  МОДАЛЬНОЕ ОКНО  //

// заполняет и открывает модальное окно товара
function openProductModal(product) {
  productModal.container.classList.remove('hidden');

  document.body.classList.add('page_locked');

  productModal.elements.brand.textContent = product.brand;
  productModal.elements.description.textContent = product.description;
  productModal.elements.family.textContent = product.family;
  productModal.elements.image.textContent = product.image;
  productModal.elements.name.textContent = product.name;
  productModal.elements.price.textContent = `${product.price} ₽`;
  productModal.elements.rating.textContent = product.rating;
  productModal.elements.volume.textContent = product.volume;

  productModal.elements.notes.replaceChildren();
  product.notes.forEach((note) => {
    const noteLi = document.createElement('li');
    noteLi.textContent = note;
    productModal.elements.notes.append(noteLi);
  });

  productModal.elements.closeButton.dataset.id = product.id;
  productModal.elements.cartButton.dataset.id = product.id;

  checkIsAvailable(productModal, product);
}

// просто закрывает модальное окно товара
function closeProductModal() {
  productModal.container.classList.add('hidden');

  document.body.classList.remove('page_locked');
}

// -----------------------------------//
// -- КОРЗИНА-- //

// добавляет товар в корзину по кнопке "В корзину" в карточке товара
function addToCart(productId) {
  const productInCart = cart.find((el) => el.productId === productId);
  if (productInCart) {
    productInCart.quantity += 1;
  } else {
    const newProductInCart = {};
    newProductInCart.productId = productId;
    newProductInCart.quantity = 1;
    cart.push(newProductInCart);
  }
}

function toggleFavorite(productId) {
  const index = favorites.indexOf(productId);
  if (index === -1) {
    favorites.push(productId);
  } else {
    favorites.splice(index, 1);
  }
}

// обновляет счетчик в кнопке шапки "Корзина"
function updateHeaderCartCount() {
  const headerCart = document.querySelector('.header__cart-count');
  let counter = 0;
  cart.forEach((el) => (counter += el.quantity));
  headerCart.textContent = counter;
}

// открывает боковую панель с корзиной
function openCart() {
  asideCart.container.classList.add('cart_opened');
  cartOverlay.classList.add('cart-overlay_visible');
  document.body.classList.add('page_locked');
}

// закрывает боковую панель с корзиной
function closeCart() {
  asideCart.container.classList.remove('cart_opened');
  cartOverlay.classList.remove('cart-overlay_visible');
  document.body.classList.remove('page_locked');
}

// полностью очищает корзину
function clearCart() {
  cart.length = 0;
}

// удаляет товар из корзины
function cartItemRemove(productId) {
  const index = cart.findIndex((item) => {
    return item.productId === productId;
  });
  if (index === -1) return;
  cart.splice(index, 1);
}

// -----------------------------------//
// -- КАТАЛОГ -- //

// главная функция обновления каталога: "Наличие", "Поиск", "Семейство", "Сортировка", "Бренд", "Цена ОТ", "Цена ДО"
function updateCatalog() {
  // stateControls = {search: '', family: '', sort: '', onlyAvailable:'', onlyFavorites:'', brand:'', priceFrom:'', priceTo:''}
  const stateControls = collectState(catalogControls.container);
  let result = products;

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

  if (stateControls.sort) {
    const sortValue = stateControls.sort.trim().toLowerCase();
    switch (sortValue) {
      case 'default':
      default:
        break;
      case 'price-asc':
        result = result.toSorted((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result = result.toSorted((a, b) => b.price - a.price);
        break;
      case 'rating-desc':
        result = result.toSorted((a, b) => b.rating - a.rating);
        break;
      case 'name-asc':
        result = result.toSorted((a, b) => a.name.localeCompare(b.name));
        break;
    }
  }

  const totalProductCards = result.length;
  totalPages = Math.ceil(totalProductCards / itemsPerPage);
  if (totalPages === 0) {
    currentPage = 1;
  } else if (currentPage > totalPages) {
    currentPage = totalPages;
  }

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const productCardsRenderOnPage = result.slice(startIndex, endIndex);

  renderPagination(totalPages);
  updatePaginationControls();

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
  renderProducts(productCardsRenderOnPage);
}

// -----------------------------------//
// -- ПАГИНАЦИЯ -- //
function renderPagination(totalPages) {
  paginationPages.container.replaceChildren();

  for (let i = 1; i < totalPages + 1; i++) {
    const templateId = 'pagination-page-template';
    const paginationButton = cloneTemplate(templateId);

    paginationButton.elements.pageButton.textContent = i;
    paginationButton.elements.pageButton.dataset.page = i;

    if (i === currentPage) {
      paginationButton.elements.pageButton.classList.add('pagination__button_active');
    }
    paginationPages.container.append(paginationButton.container);
  }
}

function updatePaginationControls() {
  pagination.elements.prevButton.disabled = currentPage === 1;
  pagination.elements.nextButton.disabled = currentPage === totalPages;
}

// -----------------------------------//
// ---- UTILS ---- //

// проверяет поле "в наличии" у товара из датасета
function checkIsAvailable(item, product) {
  const isAvailable = product.isAvailable;

  item.elements.cartButton.disabled = !isAvailable;

  if (!isAvailable) {
    item.elements.cartButton.textContent = 'Нет в наличии';
  } else {
    item.elements.cartButton.textContent = 'В корзину';
  }
}

// ===================================//
// ==== СОБЫТИЯ ==== //

//  -- Контейнеры --  //

// Обрабатывает клики по кнопкам в боковой панели корзины: закрыть, очистить, увеличить/уменьшить количество, удалить товар
asideCart.container.addEventListener('click', (e) => {
  const targetButton = e.target.closest('[data-action]');
  if (!targetButton) return;

  const action = targetButton.dataset.action;

  if (action === 'close-cart') {
    closeCart();
    return;
  }

  if (action === 'clear-cart') {
    clearCart();
    saveCart(cart);
    renderCart(products, cart);
    updateHeaderCartCount();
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
        cartItemRemove(productId);
      }
      break;
    case 'increase-cart-item': // Обрабатывает клики внутри корзины: увеличить, уменьшить или удалить товар
      cartItem.quantity++;
      break;
    case 'remove-cart-item': // Обрабатывает клики внутри корзины: увеличить, уменьшить или удалить товар
      cartItemRemove(productId);
      break;
  }
  saveCart(cart);
  renderCart(products, cart);
  updateHeaderCartCount();
});

// Обрабатывает клики по карточкам товаров: избранное, модалка, корзина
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
      toggleFavorite(productId);
      saveFavorites(favorites);
      updateCatalog();
      break;
    case 'open-product':
      openProductModal(product);
      break;
    case 'add-to-cart':
      if (!product.isAvailable) {
        return;
      }
      addToCart(productId);
      updateHeaderCartCount();
      saveCart(cart);
      renderCart(products, cart);
      openCart();
      break;
  }
});

// Обновляет каталог при вводе текста в поиск Формы
catalogControls.container.addEventListener('input', () => {
  currentPage = 1;
  updateCatalog();
});
// Обновляет каталог при изменении select-фильтров Формы
catalogControls.container.addEventListener('change', () => {
  currentPage = 1;
  updateCatalog();
});
// Обновляет каталог после сброса Формы
catalogControls.container.addEventListener('reset', () => {
  currentPage = 1;
  setTimeout(updateCatalog, 0);
});

// Обрабатывает клики внутри Модалки: закрыть её или добавить товар в корзину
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
      closeProductModal();
      break;
    case 'add-to-cart-from-modal':
      if (!product.isAvailable) {
        return;
      }
      addToCart(productId);
      updateHeaderCartCount();
      saveCart(cart);
      renderCart(products, cart);
      closeProductModal();
      openCart();
      break;
  }
});

// Обрабатывает клики по панели Пагинации
pagination.container.addEventListener('click', (e) => {
  const targetButton = e.target.closest('[data-action]');
  if (!targetButton) return;

  const action = targetButton.dataset.action;

  switch (action) {
    case 'set-page':
      const buttonPage = +targetButton.dataset.page;
      currentPage = buttonPage;
      updateCatalog();
      break;
    case 'prev-page':
      if (currentPage > 1) {
        --currentPage;
        updateCatalog();
      }
      break;
    case 'next-page':
      if (currentPage < totalPages) {
        ++currentPage;
        updateCatalog();
      }
      break;
  }
});

//  -- Кнопки --  //

// Открывает боковую корзину по клику на кнопку в шапке
cartOpenButtonHeader.addEventListener('click', () => {
  openCart();
});

// Закрывает модально окно по при нажатии на клавишу Escape
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (productModal.container.classList.contains('hidden')) return;

  closeProductModal();
});

//  -- Прочее --  //

// Закрывает корзину по клику на затемнённый фон
cartOverlay.addEventListener('click', () => {
  closeCart();
});

renderCart(products, cart);
updateHeaderCartCount();
updateCatalog();
