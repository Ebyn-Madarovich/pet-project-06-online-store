import { cloneTemplate } from '../utils/domUtils.js';
import { checkIsAvailable } from '../utils/helpers.js';

// Создаёт DOM-элемент карточки товара из template,
// заполняет данные товара и отмечает активное состояние избранного
export function createProductCard(product, favorites) {
  const templateId = 'product-card-template';
  const card = cloneTemplate(templateId);

  card.elements.detailsButton.dataset.id = product.id;
  card.elements.cartButton.dataset.id = product.id;
  card.elements.favoriteButton.dataset.id = product.id;

  checkIsAvailable(card, product);

  card.elements.brand.textContent = product.brand;
  card.elements.description.textContent = product.description;
  card.elements.family.textContent = product.family;
  if (product.image) {
    card.elements.image.src = product.image;
    card.elements.image.alt = product.name;

    card.elements.image.classList.remove('hidden');
    card.elements.imagePlaceholder.classList.add('hidden');
  } else {
    card.elements.image.removeAttribute('src');
    card.elements.image.alt = '';

    card.elements.image.classList.add('hidden');
    card.elements.imagePlaceholder.classList.remove('hidden');
  }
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
