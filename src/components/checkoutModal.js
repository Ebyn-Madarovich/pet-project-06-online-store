// Очищает старые ошибки формы оформления заказа и открывает checkout модалку
export function openCheckoutModal(checkoutModal) {
  checkoutModal.container.querySelectorAll('.checkout-modal__error').forEach((errorElement) => {
    errorElement.textContent = '';
    errorElement.classList.add('hidden');
  });

  checkoutModal.elements.message.textContent = '';
  checkoutModal.elements.message.classList.add('hidden');

  checkoutModal.container.classList.remove('hidden');
  document.body.classList.add('page_locked');
}

// Закрывает checkout-модалку и возвращает прокрутку страницы.
export function closeCheckoutModal(checkoutModal) {
  checkoutModal.container.classList.add('hidden');
  document.body.classList.remove('page_locked');
}
