import './styles/index.scss';

import { products } from './data/products.js';

import { cloneTemplate } from './utils/cloneTemplate.js'
import { processFormData } from './utils/processFormData.js'

import { saveCart, loadCart } from './utils/storage.js';

console.log('Noir Essence project started');
console.table(products);

const cart = loadCart();
console.log("Корзина Cart", cart)

//  КАРТОЧКИ ТОВАРОВ  //
const cardContainer = document.querySelector('[data-products]') 

//  КОРЗИНА  //
const cartContainer = document.querySelector('.cart')
const cartOverlay = document.querySelector(".cart-overlay")
const cartItemsContainer = document.querySelector('[data-cart-items]')

const cartTotalCost = document.querySelector('[data-cart-total]')
const cartMessage = document.querySelector(".cart__message")

const cartOpenButton = document.querySelector('.header__cart-button')
const cartCloseButton = document.querySelector('.cart__close-button')

//  ФОРМЫ  //
const catalogControls = document.querySelector('.catalog-controls');
const searchInput = document.querySelector("[name='search']")


// ---- CREATE BY TEMPLATE ---- //

function createProductCard(product) {
    const templateId = "product-card-template";
    const card = cloneTemplate(templateId);

    card.elements.detailsButton.dataset.id = product.id;
    card.elements.cartButton.dataset.id = product.id;
    
    // console.log(card);
    card.elements.brand.textContent = product.brand;
    card.elements.description.textContent = product.description;
    card.elements.family.textContent = product.family;
    card.elements.image.textContent = product.image;
    card.elements.name.textContent = product.name;
    card.elements.price.textContent = `${product.price} ₽`;
    card.elements.rating.textContent = product.rating;
    card.elements.volume.textContent = product.volume;

    return card.container;
}

function createCartItem(product, quantity, totalPrice) {
    const templateId = "cart-item-template";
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


// ---- RENDER ---- //

// -- products -- //
function renderProducts(products) {
    cardContainer.replaceChildren();
    products.forEach(product => {
        cardContainer.append(createProductCard(product));
    })
}

// -- cart -- //
function renderCart(products, cart) {
    cartItemsContainer.replaceChildren();
    cartMessage.textContent = "";
    if (cart.length === 0) {
        cartMessage.textContent = "Корзина пуста";
        cartTotalCost.textContent = `0 ₽`;
        return;
    }
    let total = 0;
    cart.forEach(item => {
        const product = products.find(product => product.id === item.productId);
        const price = product.price * item.quantity;
        total += price;
        const cartItem = createCartItem(product, item.quantity, price);
        cartItemsContainer.append(cartItem);
    })
    cartTotalCost.textContent = `${total} ₽`;
}

function addToCart(productId) {
    const productInCart = cart.find(el => el.productId === productId)
    if (productInCart) {
        productInCart.quantity += 1;
    } else {
        const newProductInCart = {};
        newProductInCart.productId = productId;
        newProductInCart.quantity = 1;
        cart.push(newProductInCart);
    }
}

function updateHeaderCartCount() {
    const headerCart = document.querySelector(".header__cart-count");
    let counter = 0;
    cart.forEach( el => counter += el.quantity);
    headerCart.textContent = counter;
}


// ---- UTILS ---- //

function openCart() {
    cartContainer.classList.add("cart_opened");
    cartOverlay.classList.add("cart-overlay_visible");  
}

function closeCart() {
    cartContainer.classList.remove("cart_opened");
    cartOverlay.classList.remove("cart-overlay_visible");
}

function cartItemRemove (productId) {
    const index = cart.findIndex( item => {
        return item.productId === productId;
    })
    if(index === -1) return;
    cart.splice(index, 1);
}

// -- state -- //

function collectState() {
  const state = processFormData(new FormData(catalogControls));

  return {
    ...state,
  };
}

// -- catalog -- //

function updateCatalog() {
    const stateControls = collectState()  // {search: '', family: '', sort: ''}
    console.log("stateControls", stateControls)
    let result = products;

    if(stateControls.search) {
        const searchValue = stateControls.search.trim().toLowerCase()
        result = result.filter(item => {
            const nameMatch = item.name.toLowerCase().includes(searchValue)
            const brandMatch = item.brand.toLowerCase().includes(searchValue)
            const notesMatch = item.notes.some(note => {
                return note.toLowerCase().includes(searchValue)
            })
            return nameMatch || brandMatch || notesMatch;
        })   
    }
    if(stateControls.family) {
        const familyValue = stateControls.family.trim().toLowerCase()
        result = result.filter(item => {
            return item.family.toLowerCase().includes(familyValue)
        })
    }
    if(stateControls.sort) {
        const sortValue = stateControls.sort.trim().toLowerCase()
        switch(sortValue) {
            case("default"):
            default:
                break;
            case("price-asc"):
                result = result.toSorted((a, b) => a.price - b.price)
                break;
            case("price-desc"):
                result = result.toSorted((a, b) => b.price - a.price)
                break;
            case("rating-desc"):
                result = result.toSorted((a, b) => b.rating - a.rating)
                break;
            case("name-asc"):
                result = result.toSorted((a, b) => a.name.localeCompare(b.name));
                break;
        }
    }

    renderProducts(result)
}







// ==== СОБЫТИЯ ==== //

//  Контейнеры  //
cardContainer.addEventListener("click", (e) => {
    const targetButton = e.target.closest("[data-action]")
    if(!targetButton) return;
    const action = targetButton.dataset.action;
    const productId = +targetButton.dataset.id;
    const product = products.find(product => {
        return product.id === productId;
    })

    if(action === "open-product") {
        console.log("Открыть товар", product);
    } else if (action === "add-to-cart") {
        addToCart(productId);
        updateHeaderCartCount();
        saveCart(cart)
        renderCart(products, cart);
        openCart()
    }
})

cartItemsContainer.addEventListener("click", (e) => {
    const targetButton = e.target.closest("[data-action]");
    if (!targetButton) return;

    const productId = +targetButton.dataset.id;
    const cartItem = cart.find( item => item.productId === productId);
    if (!cartItem) return;

    const action = targetButton.dataset.action;
    switch(action) {
        case "decrease-cart-item":
            if (cartItem.quantity > 1) {
                cartItem.quantity --
            } else {
                cartItemRemove (productId)
            }
            break;
        case "increase-cart-item":
            cartItem.quantity ++
            break;
        case "remove-cart-item":
            cartItemRemove (productId)
            break;
    }
    saveCart(cart)
    renderCart(products, cart)
    updateHeaderCartCount();
})


//  Кнопки  //
cartOpenButton.addEventListener("click", () => {
    openCart()
})

cartCloseButton.addEventListener("click", () => {
    closeCart()
})

cartOverlay.addEventListener("click", () => {
    closeCart()
})

// Фильтры //
catalogControls.addEventListener("input", () => {
    updateCatalog()   
})

catalogControls.addEventListener("change", () => {
    updateCatalog()   
})


renderProducts(products)
renderCart(products, cart)
updateHeaderCartCount()








