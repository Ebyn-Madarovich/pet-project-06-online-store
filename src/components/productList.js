import { createProductCard } from './productCard.js';

// Очищает контейнер каталога и рендерит список карточек товаров
export function renderProducts(products, favorites) {
  const productCardsContainer = document.querySelector('[data-products]');

  productCardsContainer.replaceChildren();

  products.forEach((product) => {
    productCardsContainer.append(createProductCard(product, favorites));
  });
}
