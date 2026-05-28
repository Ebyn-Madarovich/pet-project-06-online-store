// Добавляет товар в корзину.
// Если товар уже есть в корзине, увеличивает его количество
export function addToCart(cart, productId) {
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

// Полностью очищает массив корзины.
export function clearCart(cart) {
  cart.length = 0;
}

// Удаляет товар из корзины по id товара
export function cartItemRemove(cart, productId) {
  const index = cart.findIndex((item) => {
    return item.productId === productId;
  });

  if (index === -1) return;

  cart.splice(index, 1);
}
