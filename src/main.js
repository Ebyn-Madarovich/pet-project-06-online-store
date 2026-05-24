import './styles/index.scss'

import { dataset } from './data/products.js'

import { cloneTemplate, initContainer } from './utils/domUtils.js'
import { processFormData, collectState } from './utils/utils.js'

import { saveCart, loadCart } from './utils/storage.js'

// ====================================/

console.log('Noir Essence project started')

// ====================================/
const products = dataset
const cart = loadCart()
console.log('Корзина Cart', cart)
console.table(products)
// ====================================/

//  ОСНОВНЫЕ КОНТЕЙНЕРЫ  //
const productCardsContainer = document.querySelector('[data-products]')
const cartItemsContainer = document.querySelector('[data-cart-items]')

const asideCart = initContainer('.cart')
const productModal = initContainer('[data-product-modal]')

const catalogControls = initContainer('.catalog-controls')

// -----------------------------------//
//  КОРЗИНА  //
const cartOverlay = document.querySelector('.cart-overlay')
const cartTotalCost = document.querySelector('[data-cart-total]')
const cartMessage = document.querySelector('.cart__message')

const cartOpenButtonHeader = document.querySelector('.header__cart-button')
const cartCloseButton = document.querySelector('.cart__close-button')
// -----------------------------------//

// -----------------------------------//
//  ФОРМЫ-КАТАЛОГ  //
const catalogEmptyMessage = document.querySelector('[data-catalog-empty]')
// -----------------------------------//

// ---- CREATE BY TEMPLATE ---- //
function createProductCard(product) {
  // создает и заполняет карточку товара
  const templateId = 'product-card-template'
  const card = cloneTemplate(templateId)

  card.elements.detailsButton.dataset.id = product.id
  card.elements.cartButton.dataset.id = product.id

  checkIsAvailable(card, product)

  card.elements.brand.textContent = product.brand
  card.elements.description.textContent = product.description
  card.elements.family.textContent = product.family
  card.elements.image.textContent = product.image
  card.elements.name.textContent = product.name
  card.elements.price.textContent = `${product.price} ₽`
  card.elements.rating.textContent = product.rating
  card.elements.volume.textContent = product.volume

  return card.container
}

function createCartItem(product, quantity, totalPrice) {
  // создает и заполняет карточку товара для корзины
  const templateId = 'cart-item-template'
  const cartItem = cloneTemplate(templateId)

  cartItem.elements.decreaseButton.dataset.id = product.id
  cartItem.elements.increaseButton.dataset.id = product.id
  cartItem.elements.removeButton.dataset.id = product.id

  cartItem.elements.name.textContent = product.name
  cartItem.elements.brand.textContent = product.brand
  cartItem.elements.price.textContent = `${product.price} ₽`
  cartItem.elements.quantity.textContent = quantity
  cartItem.elements.total.textContent = `${totalPrice} ₽`

  return cartItem.container
}

// -----------------------------------//
//  RENDER  //
function renderProducts(products) {
  // отрисовывает карточки с товарами в каталог по массиву products
  productCardsContainer.replaceChildren()
  products.forEach((product) => {
    productCardsContainer.append(createProductCard(product))
  })
}

function renderCart(products, cart) {
  // отрисовывает товары внутри корзины боковой панели по массиву cart
  cartItemsContainer.replaceChildren()
  cartMessage.textContent = ''
  if (cart.length === 0) {
    cartMessage.textContent = 'Корзина пуста'
    cartTotalCost.textContent = `0 ₽`
    return
  }
  let total = 0
  cart.forEach((item) => {
    const product = products.find((product) => product.id === item.productId)
    const price = product.price * item.quantity
    total += price
    const cartItem = createCartItem(product, item.quantity, price)
    cartItemsContainer.append(cartItem)
  })
  cartTotalCost.textContent = `${total} ₽`
}
// -----------------------------------//

// -----------------------------------//
//  МОДАЛЬНОЕ ОКНО  //
function openProductModal(product) {
  // заполняет и открывает модальное окно товара
  productModal.container.hidden = false

  document.body.classList.add('page_locked')

  productModal.elements.brand.textContent = product.brand
  productModal.elements.description.textContent = product.description
  productModal.elements.family.textContent = product.family
  productModal.elements.image.textContent = product.image
  productModal.elements.name.textContent = product.name
  productModal.elements.price.textContent = `${product.price} ₽`
  productModal.elements.rating.textContent = product.rating
  productModal.elements.volume.textContent = product.volume

  productModal.elements.notes.replaceChildren()
  product.notes.forEach((note) => {
    const noteLi = document.createElement('li')
    noteLi.textContent = note
    productModal.elements.notes.append(noteLi)
  })

  productModal.elements.closeButton.dataset.id = product.id
  productModal.elements.cartButton.dataset.id = product.id

  checkIsAvailable(productModal, product)
}

function closeProductModal() {
  // просто закрывает модальное окно товара
  productModal.container.hidden = true

  document.body.classList.remove('page_locked')
}

// -----------------------------------//
// -- КОРЗИНА-- //
function addToCart(productId) {
  // добавляет товар в корзину по кнопке "В корзину" в карточке товара
  const productInCart = cart.find((el) => el.productId === productId)
  if (productInCart) {
    productInCart.quantity += 1
  } else {
    const newProductInCart = {}
    newProductInCart.productId = productId
    newProductInCart.quantity = 1
    cart.push(newProductInCart)
  }
}

function updateHeaderCartCount() {
  // обновляет счетчик в кнопке шапки "Корзина"
  const headerCart = document.querySelector('.header__cart-count')
  let counter = 0
  cart.forEach((el) => (counter += el.quantity))
  headerCart.textContent = counter
}

function openCart() {
  // открывает боковую панель с корзиной
  asideCart.container.classList.add('cart_opened')
  cartOverlay.classList.add('cart-overlay_visible')
  document.body.classList.add('page_locked')
}

function closeCart() {
  // закрывает боковую панель с корзиной
  asideCart.container.classList.remove('cart_opened')
  cartOverlay.classList.remove('cart-overlay_visible')
  document.body.classList.remove('page_locked')
}

function cartItemRemove(productId) {
  // удаляет товар из корзины
  const index = cart.findIndex((item) => {
    return item.productId === productId
  })
  if (index === -1) return
  cart.splice(index, 1)
}

// -- КАТАЛОГ -- //
function updateCatalog() {
  //главная функция фильтров для "Поиск", "Семейство", "Сортировка"
  const stateControls = collectState(catalogControls.container) // {search: '', family: '', sort: ''}
  let result = products

  if (stateControls.search) {
    const searchValue = stateControls.search.trim().toLowerCase()
    result = result.filter((item) => {
      const nameMatch = item.name.toLowerCase().includes(searchValue)
      const brandMatch = item.brand.toLowerCase().includes(searchValue)
      const notesMatch = item.notes.some((note) => {
        return note.toLowerCase().includes(searchValue)
      })
      return nameMatch || brandMatch || notesMatch
    })
  }
  if (stateControls.family) {
    const familyValue = stateControls.family.trim().toLowerCase()
    result = result.filter((item) => {
      return item.family.toLowerCase().includes(familyValue)
    })
  }
  if (stateControls.sort) {
    const sortValue = stateControls.sort.trim().toLowerCase()
    switch (sortValue) {
      case 'default':
      default:
        break
      case 'price-asc':
        result = result.toSorted((a, b) => a.price - b.price)
        break
      case 'price-desc':
        result = result.toSorted((a, b) => b.price - a.price)
        break
      case 'rating-desc':
        result = result.toSorted((a, b) => b.rating - a.rating)
        break
      case 'name-asc':
        result = result.toSorted((a, b) => a.name.localeCompare(b.name))
        break
    }
  }
  if (result.length === 0) {
    catalogEmptyMessage.hidden = false
  } else {
    catalogEmptyMessage.hidden = true
  }
  renderProducts(result)
}

// ---- UTILS ---- //
function checkIsAvailable(item, product) {
  // проверяет поле "в наличии" у товара из датасета
  const isAvailable = product.isAvailable

  item.elements.cartButton.disabled = !isAvailable

  if (!isAvailable) {
    item.elements.cartButton.textContent = 'Нет в наличии'
  } else {
    item.elements.cartButton.textContent = 'В корзину'
  }
}

// ==== СОБЫТИЯ ==== //

//  -- Контейнеры --  //

// Обрабатывает клики по карточкам товаров: открыть модалку или добавить товар в корзину
productCardsContainer.addEventListener('click', (e) => {
  const targetButton = e.target.closest('[data-action]')
  if (!targetButton) return
  const action = targetButton.dataset.action
  const productId = +targetButton.dataset.id
  const product = products.find((product) => {
    return product.id === productId
  })

  if (action === 'open-product') {
    openProductModal(product)
  } else if (action === 'add-to-cart') {
    if (!product.isAvailable) {
      return
    }
    addToCart(productId)
    updateHeaderCartCount()
    saveCart(cart)
    renderCart(products, cart)
    openCart()
  }
})

// Обрабатывает клики внутри корзины: увеличить, уменьшить или удалить товар
cartItemsContainer.addEventListener('click', (e) => {
  const targetButton = e.target.closest('[data-action]')
  if (!targetButton) return

  const productId = +targetButton.dataset.id
  const cartItem = cart.find((item) => item.productId === productId)
  if (!cartItem) return

  const action = targetButton.dataset.action
  switch (action) {
    case 'decrease-cart-item':
      if (cartItem.quantity > 1) {
        cartItem.quantity--
      } else {
        cartItemRemove(productId)
      }
      break
    case 'increase-cart-item':
      cartItem.quantity++
      break
    case 'remove-cart-item':
      cartItemRemove(productId)
      break
  }
  saveCart(cart)
  renderCart(products, cart)
  updateHeaderCartCount()
})

// Обновляет каталог при вводе текста в поиск
catalogControls.container.addEventListener('input', () => {
  updateCatalog()
})

// Обновляет каталог при изменении select-фильтров
catalogControls.container.addEventListener('change', () => {
  updateCatalog()
})

// Обновляет каталог после сброса формы
catalogControls.container.addEventListener('reset', () => {
  setTimeout(updateCatalog, 0)
})

// Обрабатывает клики внутри модалки: закрыть её или добавить товар в корзину
productModal.container.addEventListener('click', (e) => {
  const targetButton = e.target.closest('[data-action]')
  if (!targetButton) return

  const productId = +targetButton.dataset.id

  const action = targetButton.dataset.action

  const product = products.find((product) => {
    return product.id === productId
  })

  switch (action) {
    case 'close-product-modal':
      closeProductModal()
      break
    case 'add-to-cart-from-modal':
      if (!product.isAvailable) {
        return
      }
      addToCart(productId)
      updateHeaderCartCount()
      saveCart(cart)
      renderCart(products, cart)
      closeProductModal()
      openCart()
      break
  }
})

//  -- Кнопки --  //

// Открывает боковую корзину по клику на кнопку в шапке
cartOpenButtonHeader.addEventListener('click', () => {
  openCart()
})

// Закрывает боковую корзину по клику на кнопку закрытия
cartCloseButton.addEventListener('click', () => {
  closeCart()
})

// Закрывает модально окно по при нажатии на клавишу Escape
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return
  if (productModal.container.hidden) return

  closeProductModal()
})

//  -- Прочее --  //

// Закрывает корзину по клику на затемнённый фон
cartOverlay.addEventListener('click', () => {
  closeCart()
})

renderProducts(products)
renderCart(products, cart)
updateHeaderCartCount()
