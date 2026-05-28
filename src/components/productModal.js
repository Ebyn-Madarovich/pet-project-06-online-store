import { checkIsAvailable } from '../utils/helpers.js';

// Заполняет модалку данными выбранного товара и открывает её
export function openProductModal(productModal, product) {
  productModal.container.classList.remove('hidden');

  document.body.classList.add('page_locked');

  productModal.elements.brand.textContent = product.brand;
  productModal.elements.description.textContent = product.description;
  productModal.elements.family.textContent = product.family;
  if (product.image) {
    productModal.elements.image.src = product.image;
    productModal.elements.image.alt = product.name;

    productModal.elements.image.classList.remove('hidden');
    productModal.elements.imagePlaceholder.classList.add('hidden');
  } else {
    productModal.elements.image.removeAttribute('src');
    productModal.elements.image.alt = '';

    productModal.elements.image.classList.add('hidden');
    productModal.elements.imagePlaceholder.classList.remove('hidden');
  }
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

// Закрывает модалку товара и возвращает прокрутку страницы
export function closeProductModal(productModal) {
  productModal.container.classList.add('hidden');

  document.body.classList.remove('page_locked');
}
