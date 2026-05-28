import { readdirSync, mkdirSync, statSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const inputDir = 'source-images';
const outputDir = 'public/images/products';

mkdirSync(outputDir, { recursive: true });

const files = readdirSync(inputDir).filter((file) => {
  return /\.(png|jpg|jpeg|webp)$/i.test(file);
});

for (const file of files) {
  const inputPath = path.join(inputDir, file);
  const fileName = path.parse(file).name;
  const outputPath = path.join(outputDir, `${fileName}.webp`);

  await sharp(inputPath)
    .resize({
      width: 1200,
      height: 1200,
      fit: 'cover',
      position: 'center',
      withoutEnlargement: false,
    })
    .webp({
      quality: 88,
      effort: 6,
    })
    .toFile(outputPath);

  const sizeKb = Math.round(statSync(outputPath).size / 1024);

  console.log(`${file} -> ${fileName}.webp — ${sizeKb} KB`);
}
