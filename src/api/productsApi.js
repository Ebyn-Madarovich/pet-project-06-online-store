const PRODUCTS_URL = 'http://217.60.26.206/data/products.json';

export async function fetchProducts() {
  const response = await fetch(PRODUCTS_URL);

  if (!response.ok) {
    throw new Error(`Ошибка загрузки товаров: ${response.status}`);
  }

  const products = await response.json();

  if (!Array.isArray(products)) {
    throw new Error('Ошибка формата данных: ожидался массив товаров');
  }

  return products;
}
