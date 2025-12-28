# Elite Portrait System - GBA-Level Quality

## Overview
The portrait system has been upgraded to **Game Boy Advance-level graphics quality** with real-time animations, stress reactivity, and story-driven expressions. Characters now feel **alive** and react dynamically to the game state.

## 🎮 Game Boy Advance Graphics Features

### 1. **GBA Color Palette System**
- **15-bit color (RGB555)**: Authentic GBA color format
- **16-color palettes**: Limited palette per sprite (GBA standard)
- **Color quantization**: Automatic conversion to GBA palette
- **Perceptual color matching**: Weighted RGB distance for better color selection

### 2. **Pixel-Perfect Rendering**
- **Crisp edges**: No anti-aliasing, pure pixel art
- **Optimized for 64x64 and 96x96**: Standard GBA sprite sizes
- **Deterministic rendering**: Same seed = same portrait (for consistency)

## 🎭 Animation System - Making Characters Feel Alive

### Real-Time Animations

#### **Blinking**
- Natural blink cycle every 2-4 seconds
- Smooth open/close animation
- Eyes remain closed for realistic duration

#### **Breathing**
- Subtle chest movement (vertical offset)
- Slow, natural breathing rhythm
- Adds life to static portraits

#### **Micro-Expressions**
- Subtle facial movements
- Continuous subtle variations
- Prevents "dead" static appearance

#### **Eye Movement**
- Subtle eye tracking
- Natural eye wander
- Makes character feel aware

### Stress & Emotion Effects

#### **Sweat Drops** (Stress > 60)
- Animated sweat drops appear on forehead
- Drops fall naturally down face
- Intensity increases with stress level

#### **Tears** (Fear > 70 + Stress > 70)
- Tears appear and fall from eyes
- Multiple tear streams
- Emotional impact

#### **Color Shifts**
- **High Fear**: Skin becomes pale (desaturated, blue tint)
- **High Stress**: Skin becomes flushed (red tint)
- **Extreme Stress + Fear**: Shock - very pale appearance
- Real-time color adjustment based on emotion

## 📖 Story Reactivity

### Dynamic Expression System

The portrait automatically determines expression based on:

1. **Story Context** (Priority)
   - `isBreaking`: Character is breaking down → **broken** expression
   - `justConfronted` + high stress → **defiant** expression
   - `evidenceShown` + high fear → **terrified** expression
   - `isLying` → **guarded** expression

2. **Stress/Fear Levels**
   - Fear > 80 → **terrified**
   - Fear > 60 OR (Stress > 70 + Fear > 40) → **stressed**
   - Stress > 50 → **anxious**
   - Fear > 40 → **guarded**

3. **Base Expression** (fallback)
   - User-specified expression if no context applies

### Expression Types

- **neutral**: Balanced, calm
- **anxious**: Wide eyes, thin mouth, furrowed brows
- **guarded**: Narrow eyes, defensive posture
- **cold**: Narrow eyes, downturned mouth
- **legal**: Professional, neutral
- **stressed**: Wide eyes, trembling, sweat
- **terrified**: Very wide eyes, dilated pupils, pale
- **defiant**: Strong eye contact, tense mouth
- **broken**: Defeated, eyes half-closed, pale

## 🎨 Visual Features

### Eye System
- **Dilation**: Pupils dilate when scared (fear > 60)
- **Blinking**: Natural blink animation
- **Eye bags**: More pronounced when stressed
- **Expression-based**: Eye shape changes with emotion
- **Tracking**: Subtle eye movement

### Mouth System
- **Trembling**: Mouth trembles when stress > 70
- **Micro-expressions**: Subtle mouth movements
- **Expression-based**: Mouth shape changes with emotion
- **Lip detail**: Upper/lower lip with proper shading

### Skin System
- **Real-time color shifts**: Based on stress/fear
- **8 skin tone variations**: From very light to deep
- **Stress-based paleness**: Character pales when scared
- **Flush effect**: Character flushes when stressed (but not scared)

## 🔄 Real-Time Updates

### Integration with Game State

The portrait automatically updates based on:

```tsx
<PortraitCanvas
  seed="eliflet"
  stressLevel={gameState.fearLevel}
  fearLevel={gameState.fearLevel}
  storyContext={{
    stage: gameState.stage,
    justConfronted: /* recent confrontation */,
    evidenceShown: gameState.evidence.length > 0,
    isLying: /* character is lying */,
    isBreaking: gameState.fearLevel > 80
  }}
/>
```

### Automatic Reactions

- **Evidence shown**: Character becomes terrified
- **Confrontation**: Character becomes defiant or stressed
- **High fear**: Character pales, eyes dilate, sweat appears
- **Breaking point**: Character shows broken expression, tears appear
- **Lying**: Character becomes guarded, avoids eye contact

## 🎯 Performance

- **60fps animations**: Smooth, real-time updates
- **Optimized rendering**: Efficient canvas operations
- **GBA palette caching**: Palette generated once per character
- **Delta-time based**: Frame-rate independent animations

## 📊 Technical Details

### Animation State
```typescript
{
  blinkPhase: 0-1,           // Blink animation
  breathPhase: 0-1,          // Breathing cycle
  microExpressionPhase: 0-1, // Micro-expressions
  eyeOffsetX/Y: number,      // Eye movement
  sweatDrops: Array,         // Active sweat drops
  tears: Array,              // Active tears
  time: number               // Animation time
}
```

### Color System
- **RGB555 conversion**: 15-bit color format
- **16-color palette**: GBA sprite standard
- **Perceptual matching**: Weighted color distance
- **Stress color shifts**: Real-time color adjustment

## 🎬 Usage Example

```tsx
// Basic usage
<PortraitCanvas
  seed="character-name"
  size={96}
/>

// With stress/fear reactivity
<PortraitCanvas
  seed="eliflet"
  stressLevel={75}
  fearLevel={80}
  storyContext={{
    stage: 5,
    justConfronted: true,
    evidenceShown: true,
    isBreaking: true
  }}
/>
```

## 🌟 Elite Features Summary

✅ **GBA-level graphics** (15-bit color, 16-color palettes)  
✅ **Real-time animations** (blinking, breathing, micro-expressions)  
✅ **Stress reactivity** (sweat, tears, color shifts)  
✅ **Story-driven expressions** (automatic based on context)  
✅ **Dynamic eye system** (dilation, movement, blinking)  
✅ **Emotional color shifts** (pale when scared, flushed when stressed)  
✅ **60fps performance** (smooth animations)  
✅ **Makes characters feel alive** (subtle movements, reactions)

## 🎮 Game Boy Advance Authenticity

The system matches GBA graphics quality:
- **15-bit color depth** (RGB555)
- **16-color sprite palettes**
- **Pixel-perfect rendering**
- **Optimized for small sprites** (64x64, 96x96)
- **Smooth animations** (GBA had 60fps capability)

## 🚀 Result

Characters now:
- **Feel alive** with subtle animations
- **React to stress** with visual changes
- **Respond to story** with appropriate expressions
- **Show emotion** through color shifts and effects
- **Look professional** with GBA-level graphics quality

The portrait system is now **elite-level** and matches the quality of professional Game Boy Advance games!

