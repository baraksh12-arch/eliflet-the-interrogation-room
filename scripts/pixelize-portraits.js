#!/usr/bin/env node

/**
 * Asset Pixelizer Pipeline
 * Converts high-res portrait PNGs to pixel-art style with:
 * - Downscaling to target size
 * - Palette quantization (16-32 colors)
 * - Ordered dithering
 * - Subtle CRT overlay
 * 
 * Usage: node scripts/pixelize-portraits.js [input-dir] [output-dir] [options]
 * 
 * Options:
 *   --size <number>     Target size (default: 96)
 *   --palette <number>   Palette size 16-32 (default: 24)
 *   --dither             Enable dithering (default: true)
 *   --crt                Enable CRT overlay (default: true)
 */

import sharp from 'sharp';
import { readdir, mkdir } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Parse arguments
const args = process.argv.slice(2);
const inputDir = args[0] || join(__dirname, '../assets/portraits_src');
const outputDir = args[1] || join(__dirname, '../assets/portraits_out');

let targetSize = 96;
let paletteSize = 24;
let enableDither = true;
let enableCRT = true;

for (let i = 2; i < args.length; i++) {
  if (args[i] === '--size' && args[i + 1]) {
    targetSize = parseInt(args[i + 1], 10);
    i++;
  } else if (args[i] === '--palette' && args[i + 1]) {
    paletteSize = parseInt(args[i + 1], 10);
    i++;
  } else if (args[i] === '--dither') {
    enableDither = true;
  } else if (args[i] === '--no-dither') {
    enableDither = false;
  } else if (args[i] === '--crt') {
    enableCRT = true;
  } else if (args[i] === '--no-crt') {
    enableCRT = false;
  }
}

/**
 * Generate color palette using median cut or similar
 * Simplified version - uses sharp's built-in quantization
 */
async function quantizeImage(imageBuffer, paletteSize) {
  return await sharp(imageBuffer)
    .png({ palette: true, colors: paletteSize })
    .toBuffer();
}

/**
 * Apply ordered dithering using Bayer matrix
 */
async function applyDithering(imageBuffer, width, height) {
  const image = sharp(imageBuffer);
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  
  const BAYER_4X4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  
  const channels = info.channels;
  const threshold = 8;
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * channels;
      const bayerValue = BAYER_4X4[y % 4][x % 4];
      const ditherThreshold = (bayerValue / 16) * threshold;
      
      for (let c = 0; c < Math.min(3, channels); c++) {
        const value = data[idx + c];
        const quantized = Math.floor(value / (256 / threshold)) * (256 / threshold);
        const nextQuantized = Math.ceil(value / (256 / threshold)) * (256 / threshold);
        
        if (value % (256 / threshold) < ditherThreshold) {
          data[idx + c] = Math.max(0, Math.min(255, quantized));
        } else {
          data[idx + c] = Math.max(0, Math.min(255, nextQuantized));
        }
      }
    }
  }
  
  return await sharp(data, {
    raw: {
      width,
      height,
      channels: channels
    }
  }).png().toBuffer();
}

/**
 * Apply subtle CRT scanlines overlay
 */
async function applyCRTOverlay(imageBuffer, width, height) {
  const image = sharp(imageBuffer);
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  
  const channels = info.channels;
  const lineHeight = 2;
  const intensity = 0.1;
  
  for (let y = 0; y < height; y++) {
    const isScanline = (y % (lineHeight * 2)) < lineHeight;
    if (isScanline) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * channels;
        for (let c = 0; c < Math.min(3, channels); c++) {
          data[idx + c] = Math.max(0, Math.min(255, data[idx + c] * (1 - intensity)));
        }
      }
    }
  }
  
  return await sharp(data, {
    raw: {
      width,
      height,
      channels: channels
    }
  }).png().toBuffer();
}

/**
 * Process a single image file
 */
async function processImage(inputPath, outputPath) {
  try {
    console.log(`Processing: ${inputPath}`);
    
    // Read and resize
    let image = sharp(inputPath)
      .resize(targetSize, targetSize, {
        kernel: sharp.kernel.lanczos3,
        fit: 'cover'
      });
    
    let imageBuffer = await image.png().toBuffer();
    
    // Quantize palette
    imageBuffer = await quantizeImage(imageBuffer, paletteSize);
    
    // Get dimensions for dithering/CRT
    const { width, height } = await sharp(imageBuffer).metadata();
    
    // Apply dithering if enabled
    if (enableDither) {
      imageBuffer = await applyDithering(imageBuffer, width, height);
    }
    
    // Apply CRT overlay if enabled
    if (enableCRT) {
      imageBuffer = await applyCRTOverlay(imageBuffer, width, height);
    }
    
    // Save output
    await sharp(imageBuffer).png().toFile(outputPath);
    console.log(`  ✓ Saved: ${outputPath}`);
    
  } catch (error) {
    console.error(`  ✗ Error processing ${inputPath}:`, error.message);
  }
}

/**
 * Main function
 */
async function main() {
  try {
    // Ensure output directory exists
    await mkdir(outputDir, { recursive: true });
    
    // Read input directory
    const files = await readdir(inputDir);
    const imageFiles = files.filter(f => 
      /\.(png|jpg|jpeg)$/i.test(f)
    );
    
    if (imageFiles.length === 0) {
      console.log(`No image files found in ${inputDir}`);
      console.log('Place PNG/JPG files in assets/portraits_src/ and run again.');
      return;
    }
    
    console.log(`Found ${imageFiles.length} image(s) to process`);
    console.log(`Settings: size=${targetSize}, palette=${paletteSize}, dither=${enableDither}, crt=${enableCRT}`);
    console.log('');
    
    // Process each image
    for (const file of imageFiles) {
      const inputPath = join(inputDir, file);
      const outputPath = join(outputDir, file.replace(/\.(jpg|jpeg)$/i, '.png'));
      await processImage(inputPath, outputPath);
    }
    
    console.log('');
    console.log(`✓ Processed ${imageFiles.length} image(s)`);
    console.log(`Output directory: ${outputDir}`);
    
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

main();

