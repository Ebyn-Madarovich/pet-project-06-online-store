import { dataset } from '../data/products.js';

export const CART_STORAGE_KEY = "noir-essence-cart";

const products = dataset;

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