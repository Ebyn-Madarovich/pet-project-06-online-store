import { products } from "../data/products";

export const CART_STORAGE_KEY = "noir-essence-cart";

export function saveCart(cart) {
    const cartString = JSON.stringify(cart);
    localStorage.setItem(CART_STORAGE_KEY, cartString)    
}

export function loadCart() {
    try {
        const raw = localStorage.getItem(CART_STORAGE_KEY)
        const parsed = raw ? JSON.parse(raw) : []
        return parsed
    } catch (e) {
        console.warn('CART storage corrupted', e);
        return [];
    }
}