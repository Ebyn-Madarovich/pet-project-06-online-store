const CART_STORAGE_KEY = 'noir-essence-cart';
const FAVORITES_STORAGE_KEY = 'noir-essence-favorites';

// Сохраняет корзину в localStorage
export function saveCart(cart) {
  const cartString = JSON.stringify(cart);
  localStorage.setItem(CART_STORAGE_KEY, cartString);
}

// Загружает корзину из localStorage
// Если данных нет или они повреждены, возвращает пустой массив
export function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];

    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.warn('CART storage corrupted', e);
    return [];
  }
}

// Сохраняет избранные товары в localStorage
export function saveFavorites(favorites) {
  const favoritesString = JSON.stringify(favorites);
  localStorage.setItem(FAVORITES_STORAGE_KEY, favoritesString);
}

// Загружает избранные товары из localStorage
// Если данных нет или они повреждены, возвращает пустой массив
export function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];

    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.warn('FAVORITES storage corrupted', e);
    return [];
  }
}
