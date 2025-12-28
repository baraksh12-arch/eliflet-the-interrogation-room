#!/usr/bin/env node

/**
 * Elite Game Boy Color Portrait Converter
 * Converts realistic portraits to elite GBC-style pixel art
 * - 160x144 resolution (Game Boy family)
 * - Realistic but pixelated (not cartoon/anime)
 * - Limited palette with dithering
 * - Animation frame generation
 * - Sprite sheet creation
 */

import sharp from 'sharp';
import { mkdir } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Authentic Game Boy Color palette - limited 4-color palette
// Classic GBC green monochrome style with slight color variation
const GBC_AUTHENTIC_PALETTE = [
  { r: 155, g: 188, b: 15 },   // Light green (GBC light)
  { r: 139, g: 172, b: 15 },   // Medium green (GBC medium)
  { r: 48, g: 98, b: 48 },     // Dark green (GBC dark)
  { r: 15, g: 56, b: 15 }      // Darkest green (GBC darkest)
];

// Extended palette for more realistic portraits (8 colors - still very limited)
// Based on GBC's actual color capabilities but muted
const GBC_EXTENDED_PALETTE = [
  // Skin tones (muted, green-tinted)
  { r: 140, g: 160, b: 100 },  // Light skin (green-tinted)
  { r: 100, g: 130, b: 80 },    // Medium skin
  { r: 70, g: 100, b: 60 },     // Dark skin
  { r: 40, g: 70, b: 40 },      // Darkest skin/shadow
  
  // Features
  { r: 180, g: 200, b: 160 },   // Eye white (slightly green)
  { r: 50, g: 70, b: 30 },      // Brown eyes (green-tinted)
  { r: 90, g: 110, b: 70 },     // Lips
  { r: 30, g: 50, b: 30 },      // Dark outlines/background
];

// 4x4 Bayer matrix for ordered dithering
const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5]
];

/**
 * Convert RGB to grayscale luminance (for GBC-style conversion)
 */
function rgbToLuminance(r, g, b) {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

/**
 * Find nearest palette color
 */
function findNearestPaletteColor(r, g, b, useExtended = true) {
  const palette = useExtended ? GBC_EXTENDED_PALETTE : GBC_AUTHENTIC_PALETTE;
  
  // For authentic GBC style, convert to grayscale first, then map
  if (!useExtended) {
    const luminance = rgbToLuminance(r, g, b);
    // Map luminance to 4-color GBC palette
    if (luminance < 64) return GBC_AUTHENTIC_PALETTE[3];
    if (luminance < 128) return GBC_AUTHENTIC_PALETTE[2];
    if (luminance < 192) return GBC_AUTHENTIC_PALETTE[1];
    return GBC_AUTHENTIC_PALETTE[0];
  }
  
  // For extended palette, find nearest color
  let minDist = Infinity;
  let closest = palette[0];
  
  for (const paletteColor of palette) {
    const dr = r - paletteColor.r;
    const dg = g - paletteColor.g;
    const db = b - paletteColor.b;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);
    
    if (dist < minDist) {
      minDist = dist;
      closest = paletteColor;
    }
  }
  
  return closest;
}

/**
 * Apply GBC palette with dithering (authentic GBC style)
 */
async function applyGBPalette(imageBuffer, width, height, useExtended = true) {
  const image = sharp(imageBuffer);
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  
  const channels = info.channels;
  const palette = useExtended ? GBC_EXTENDED_PALETTE : GBC_AUTHENTIC_PALETTE;
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * channels;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      
      // Find nearest palette color
      const nearest = findNearestPaletteColor(r, g, b, useExtended);
      
      // Apply dithering with Bayer matrix
      const bayerValue = BAYER_4X4[y % 4][x % 4];
      const ditherThreshold = bayerValue / 16;
      
      if (useExtended) {
        const error = Math.sqrt((r - nearest.r) ** 2 + (g - nearest.g) ** 2 + (b - nearest.b) ** 2);
        
        // Use dithering for smoother transitions
        if (error > 25 && ditherThreshold > 0.5) {
          // Find second nearest for dithering
          let secondNearest = palette[0];
          let secondMinDist = Infinity;
          for (const paletteColor of palette) {
            if (paletteColor === nearest) continue;
            const dr = r - paletteColor.r;
            const dg = g - paletteColor.g;
            const db = b - paletteColor.b;
            const dist = Math.sqrt(dr * dr + dg * dg + db * db);
            if (dist < secondMinDist) {
              secondMinDist = dist;
              secondNearest = paletteColor;
            }
          }
          
          // Alternate between nearest and second nearest based on dither pattern
          const useSecond = ditherThreshold > 0.7;
          const finalColor = useSecond ? secondNearest : nearest;
          data[idx] = finalColor.r;
          data[idx + 1] = finalColor.g;
          data[idx + 2] = finalColor.b;
        } else {
          data[idx] = nearest.r;
          data[idx + 1] = nearest.g;
          data[idx + 2] = nearest.b;
        }
      } else {
        // Pure 4-color GBC with dithering
        const luminance = rgbToLuminance(r, g, b);
        let adjusted = luminance / 255;
        
        // Apply dithering
        adjusted += (ditherThreshold - 0.5) * 0.15;
        adjusted = Math.max(0, Math.min(1, adjusted));
        
        // Map to 4-color palette
        let finalColor;
        if (adjusted < 0.25) finalColor = GBC_AUTHENTIC_PALETTE[3];
        else if (adjusted < 0.5) finalColor = GBC_AUTHENTIC_PALETTE[2];
        else if (adjusted < 0.75) finalColor = GBC_AUTHENTIC_PALETTE[1];
        else finalColor = GBC_AUTHENTIC_PALETTE[0];
        
        data[idx] = finalColor.r;
        data[idx + 1] = finalColor.g;
        data[idx + 2] = finalColor.b;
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
 * Create base portrait at 160x144
 */
async function createBasePortrait(inputPath) {
  console.log('Creating base portrait...');
  
  // Load and resize to 160x144 with nearest neighbor for pixel art
  let image = sharp(inputPath)
    .resize(160, 144, {
      kernel: sharp.kernel.nearest, // Pixel-perfect scaling
      fit: 'cover',
      position: 'center'
    });
  
  let imageBuffer = await image.png().toBuffer();
  
  // Apply GBC palette (useExtended=false for pure 4-color, true for 8-color extended)
  imageBuffer = await applyGBPalette(imageBuffer, 160, 144, true);
  
  return imageBuffer;
}

/**
 * Modify eyes for animation frames
 */
async function modifyEyes(imageBuffer, modification) {
  const image = sharp(imageBuffer);
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  
  const width = info.width;
  const height = info.height;
  const channels = info.channels;
  
  // Eye region (approximate center-top area)
  const eyeY = Math.floor(height * 0.35);
  const eyeHeight = Math.floor(height * 0.12);
  const leftEyeX = Math.floor(width * 0.35);
  const rightEyeX = Math.floor(width * 0.65);
  const eyeWidth = Math.floor(width * 0.12);
  
  // Use GBC extended palette colors for modifications
  const skinTone = { r: 100, g: 130, b: 80 }; // Medium skin (GBC extended)
  const eyeWhite = { r: 180, g: 200, b: 160 }; // Eye white (GBC extended)
  const darkColor = { r: 30, g: 50, b: 30 }; // Dark outlines (GBC extended)
  
  if (modification === 'blink') {
    // Close eyes - draw eyelid over eyes
    for (let y = eyeY; y < eyeY + eyeHeight; y++) {
      for (let x = leftEyeX - eyeWidth/2; x < leftEyeX + eyeWidth/2; x++) {
        if (x >= 0 && x < width && y >= 0 && y < height) {
          const idx = (y * width + x) * channels;
          data[idx] = skinTone.r;
          data[idx + 1] = skinTone.g;
          data[idx + 2] = skinTone.b;
        }
      }
      for (let x = rightEyeX - eyeWidth/2; x < rightEyeX + eyeWidth/2; x++) {
        if (x >= 0 && x < width && y >= 0 && y < height) {
          const idx = (y * width + x) * channels;
          data[idx] = skinTone.r;
          data[idx + 1] = skinTone.g;
          data[idx + 2] = skinTone.b;
        }
      }
    }
  } else if (modification === 'blink2') {
    // Half-open eyes
    const halfHeight = Math.floor(eyeHeight * 0.6);
    for (let y = eyeY; y < eyeY + halfHeight; y++) {
      for (let x = leftEyeX - eyeWidth/2; x < leftEyeX + eyeWidth/2; x++) {
        if (x >= 0 && x < width && y >= 0 && y < height) {
          const idx = (y * width + x) * channels;
          data[idx] = skinTone.r;
          data[idx + 1] = skinTone.g;
          data[idx + 2] = skinTone.b;
        }
      }
      for (let x = rightEyeX - eyeWidth/2; x < rightEyeX + eyeWidth/2; x++) {
        if (x >= 0 && x < width && y >= 0 && y < height) {
          const idx = (y * width + x) * channels;
          data[idx] = skinTone.r;
          data[idx + 1] = skinTone.g;
          data[idx + 2] = skinTone.b;
        }
      }
    }
  } else if (modification === 'lookL') {
    // Eyes look left - shift iris/pupil
      const irisSize = Math.floor(eyeWidth * 0.4);
      const pupilSize = Math.floor(eyeWidth * 0.25);
      const shiftX = -Math.floor(eyeWidth * 0.15);
      const eyeColor = { r: 50, g: 70, b: 30 }; // Brown eyes (GBC extended)
      
      // Left eye
      for (let y = eyeY; y < eyeY + eyeHeight; y++) {
        for (let x = leftEyeX - eyeWidth/2; x < leftEyeX + eyeWidth/2; x++) {
          if (x >= 0 && x < width && y >= 0 && y < height) {
            const idx = (y * width + x) * channels;
            const dx = x - (leftEyeX + shiftX);
            const dy = y - eyeY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < pupilSize) {
              data[idx] = darkColor.r;
              data[idx + 1] = darkColor.g;
              data[idx + 2] = darkColor.b;
            } else if (dist < irisSize) {
              data[idx] = eyeColor.r;
              data[idx + 1] = eyeColor.g;
              data[idx + 2] = eyeColor.b;
            }
          }
        }
      }
      // Right eye
      for (let y = eyeY; y < eyeY + eyeHeight; y++) {
        for (let x = rightEyeX - eyeWidth/2; x < rightEyeX + eyeWidth/2; x++) {
          if (x >= 0 && x < width && y >= 0 && y < height) {
            const idx = (y * width + x) * channels;
            const dx = x - (rightEyeX + shiftX);
            const dy = y - eyeY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < pupilSize) {
              data[idx] = darkColor.r;
              data[idx + 1] = darkColor.g;
              data[idx + 2] = darkColor.b;
            } else if (dist < irisSize) {
              data[idx] = eyeColor.r;
              data[idx + 1] = eyeColor.g;
              data[idx + 2] = eyeColor.b;
            }
          }
        }
      }
  } else if (modification === 'lookR') {
    // Eyes look right - shift iris/pupil
      const irisSize = Math.floor(eyeWidth * 0.4);
      const pupilSize = Math.floor(eyeWidth * 0.25);
      const shiftX = Math.floor(eyeWidth * 0.15);
      const eyeColor = { r: 50, g: 70, b: 30 }; // Brown eyes (GBC extended)
      
      // Left eye
      for (let y = eyeY; y < eyeY + eyeHeight; y++) {
        for (let x = leftEyeX - eyeWidth/2; x < leftEyeX + eyeWidth/2; x++) {
          if (x >= 0 && x < width && y >= 0 && y < height) {
            const idx = (y * width + x) * channels;
            const dx = x - (leftEyeX + shiftX);
            const dy = y - eyeY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < pupilSize) {
              data[idx] = darkColor.r;
              data[idx + 1] = darkColor.g;
              data[idx + 2] = darkColor.b;
            } else if (dist < irisSize) {
              data[idx] = eyeColor.r;
              data[idx + 1] = eyeColor.g;
              data[idx + 2] = eyeColor.b;
            }
          }
        }
      }
      // Right eye
      for (let y = eyeY; y < eyeY + eyeHeight; y++) {
        for (let x = rightEyeX - eyeWidth/2; x < rightEyeX + eyeWidth/2; x++) {
          if (x >= 0 && x < width && y >= 0 && y < height) {
            const idx = (y * width + x) * channels;
            const dx = x - (rightEyeX + shiftX);
            const dy = y - eyeY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < pupilSize) {
              data[idx] = darkColor.r;
              data[idx + 1] = darkColor.g;
              data[idx + 2] = darkColor.b;
            } else if (dist < irisSize) {
              data[idx] = eyeColor.r;
              data[idx + 1] = eyeColor.g;
              data[idx + 2] = eyeColor.b;
            }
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
 * Modify mouth for talk frames
 */
async function modifyMouth(imageBuffer, talkFrame) {
  const image = sharp(imageBuffer);
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  
  const width = info.width;
  const height = info.height;
  const channels = info.channels;
  
  // Mouth region
  const mouthY = Math.floor(height * 0.65);
  const mouthWidth = Math.floor(width * 0.15);
  const mouthX = Math.floor(width / 2);
  
  // Use GBC extended palette colors
  const lipColor = { r: 90, g: 110, b: 70 }; // Lips (GBC extended)
  const darkColor = { r: 30, g: 50, b: 30 }; // Dark (GBC extended)
  const skinTone = { r: 100, g: 130, b: 80 }; // Medium skin (GBC extended)
  
  if (talkFrame === 1) {
    // Slightly open
    const openHeight = 3;
    for (let y = mouthY; y < mouthY + openHeight; y++) {
      for (let x = mouthX - mouthWidth/2; x < mouthX + mouthWidth/2; x++) {
        if (x >= 0 && x < width && y >= 0 && y < height) {
          const idx = (y * width + x) * channels;
          data[idx] = darkColor.r;
          data[idx + 1] = darkColor.g;
          data[idx + 2] = darkColor.b;
        }
      }
    }
  } else if (talkFrame === 2) {
    // More open
    const openHeight = 6;
    for (let y = mouthY; y < mouthY + openHeight; y++) {
      for (let x = mouthX - mouthWidth/2; x < mouthX + mouthWidth/2; x++) {
        if (x >= 0 && x < width && y >= 0 && y < height) {
          const idx = (y * width + x) * channels;
          data[idx] = darkColor.r;
          data[idx + 1] = darkColor.g;
          data[idx + 2] = darkColor.b;
        }
      }
    }
  } else if (talkFrame === 3) {
    // Closed with subtle cheek change (slightly wider)
    const cheekWidth = Math.floor(width * 0.02);
    for (let y = mouthY - 5; y < mouthY + 5; y++) {
      for (let x = mouthX - mouthWidth/2 - cheekWidth; x < mouthX - mouthWidth/2; x++) {
        if (x >= 0 && x < width && y >= 0 && y < height) {
          const idx = (y * width + x) * channels;
          const currentR = data[idx];
          const currentG = data[idx + 1];
          const currentB = data[idx + 2];
          // Slightly darken for shadow
          data[idx] = Math.max(0, currentR - 5);
          data[idx + 1] = Math.max(0, currentG - 5);
          data[idx + 2] = Math.max(0, currentB - 5);
        }
      }
      for (let x = mouthX + mouthWidth/2; x < mouthX + mouthWidth/2 + cheekWidth; x++) {
        if (x >= 0 && x < width && y >= 0 && y < height) {
          const idx = (y * width + x) * channels;
          const currentR = data[idx];
          const currentG = data[idx + 1];
          const currentB = data[idx + 2];
          // Slightly darken for shadow
          data[idx] = Math.max(0, currentR - 5);
          data[idx + 1] = Math.max(0, currentG - 5);
          data[idx + 2] = Math.max(0, currentB - 5);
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
 * Create sprite sheet (4x2 grid)
 */
async function createSpriteSheet(frames, outputPath) {
  console.log('Creating sprite sheet...');
  
  const frameWidth = 160;
  const frameHeight = 144;
  const sheetWidth = frameWidth * 4;
  const sheetHeight = frameHeight * 2;
  
  const sheet = sharp({
    create: {
      width: sheetWidth,
      height: sheetHeight,
      channels: 4,
      background: { r: 50, g: 50, b: 60, alpha: 1 }
    }
  });
  
  const composites = [];
  for (let i = 0; i < frames.length; i++) {
    const row = Math.floor(i / 4);
    const col = i % 4;
    const x = col * frameWidth;
    const y = row * frameHeight;
    
    composites.push({
      input: frames[i],
      left: x,
      top: y
    });
  }
  
  await sheet
    .composite(composites)
    .png()
    .toFile(outputPath);
  
  console.log(`  ✓ Saved sprite sheet: ${outputPath}`);
}

/**
 * Main function
 */
async function main() {
  const inputPath = join(__dirname, '../assets/Portraits/bald.png');
  const outputDir = join(__dirname, '../assets/Portraits');
  
  try {
    await mkdir(outputDir, { recursive: true });
    
    console.log('Elite Game Boy Color Portrait Converter');
    console.log('=====================================\n');
    
    // Create base portrait
    const basePortrait = await createBasePortrait(inputPath);
    const basePath = join(outputDir, 'bald_gbc_idle.png');
    await sharp(basePortrait).png().toFile(basePath);
    console.log(`  ✓ Saved: ${basePath}\n`);
    
    // Create animation frames
    const frames = [basePortrait];
    const frameNames = [
      'bald_gbc_idle.png',
      'bald_gbc_blink.png',
      'bald_gbc_blink2.png',
      'bald_gbc_talk1.png',
      'bald_gbc_talk2.png',
      'bald_gbc_talk3.png',
      'bald_gbc_lookL.png',
      'bald_gbc_lookR.png'
    ];
    
    console.log('Creating animation frames...');
    
    // Blink frames
    const blinkFrame = await modifyEyes(basePortrait, 'blink');
    const blinkPath = join(outputDir, 'bald_gbc_blink.png');
    await sharp(blinkFrame).png().toFile(blinkPath);
    console.log(`  ✓ Saved: ${blinkPath}`);
    frames.push(blinkFrame);
    
    const blink2Frame = await modifyEyes(basePortrait, 'blink2');
    const blink2Path = join(outputDir, 'bald_gbc_blink2.png');
    await sharp(blink2Frame).png().toFile(blink2Path);
    console.log(`  ✓ Saved: ${blink2Path}`);
    frames.push(blink2Frame);
    
    // Talk frames
    const talk1Frame = await modifyMouth(basePortrait, 1);
    const talk1Path = join(outputDir, 'bald_gbc_talk1.png');
    await sharp(talk1Frame).png().toFile(talk1Path);
    console.log(`  ✓ Saved: ${talk1Path}`);
    frames.push(talk1Frame);
    
    const talk2Frame = await modifyMouth(basePortrait, 2);
    const talk2Path = join(outputDir, 'bald_gbc_talk2.png');
    await sharp(talk2Frame).png().toFile(talk2Path);
    console.log(`  ✓ Saved: ${talk2Path}`);
    frames.push(talk2Frame);
    
    const talk3Frame = await modifyMouth(basePortrait, 3);
    const talk3Path = join(outputDir, 'bald_gbc_talk3.png');
    await sharp(talk3Frame).png().toFile(talk3Path);
    console.log(`  ✓ Saved: ${talk3Path}`);
    frames.push(talk3Frame);
    
    // Look frames
    const lookLFrame = await modifyEyes(basePortrait, 'lookL');
    const lookLPath = join(outputDir, 'bald_gbc_lookL.png');
    await sharp(lookLFrame).png().toFile(lookLPath);
    console.log(`  ✓ Saved: ${lookLPath}`);
    frames.push(lookLFrame);
    
    const lookRFrame = await modifyEyes(basePortrait, 'lookR');
    const lookRPath = join(outputDir, 'bald_gbc_lookR.png');
    await sharp(lookRFrame).png().toFile(lookRPath);
    console.log(`  ✓ Saved: ${lookRPath}`);
    frames.push(lookRFrame);
    
    console.log('');
    
    // Create sprite sheet
    const sheetPath = join(outputDir, 'bald_gbc_sheet.png');
    await createSpriteSheet(frames, sheetPath);
    
    console.log('\n✓ All frames and sprite sheet created successfully!');
    
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

main();

