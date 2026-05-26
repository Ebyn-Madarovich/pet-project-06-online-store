const CART_STORAGE_KEY = 'noir-essence-cart';
const FAVORITES_STORAGE_KEY = 'noir-essence-favorites';

export function saveCart(cart) {
  const cartString = JSON.stringify(cart);
  localStorage.setItem(CART_STORAGE_KEY, cartString);
}

export function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return parsed;
  } catch (e) {
    console.warn('CART storage corrupted', e);
    return [];
  }
}

export function saveFavorites(favorites) {
  const favoritesString = JSON.stringify(favorites);
  localStorage.setItem(FAVORITES_STORAGE_KEY, favoritesString);
}

export function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return parsed;
  } catch (e) {
    console.warn('FAVORITES storage corrupted', e);
    return [];
  }
}
