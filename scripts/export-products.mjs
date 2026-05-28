import { dataset } from '../src/data/products.js';
import { writeFileSync, mkdirSync } from 'node:fs';

mkdirSync('public/data', { recursive: true });

writeFileSync('public/data/products.json', JSON.stringify(dataset, null, 2), 'utf8');

console.log('products:', dataset.length);
