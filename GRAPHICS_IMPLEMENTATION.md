# Graphics Implementation Summary

## Deliverable A: Graphics Rendering System ✅

### Files Created:
- `/src/rendering/types.ts` - Type definitions
- `/src/rendering/palette.ts` - Color palette quantization
- `/src/rendering/dithering.ts` - Ordered dithering (Bayer matrix)
- `/src/rendering/postProcessing.ts` - CRT effects (scanlines, noise, chromatic aberration, vignette)
- `/src/rendering/PixelRenderer.ts` - Core rendering pipeline
- `/src/rendering/index.ts` - Module exports

### Features:
- Low-res buffer rendering (default 320x200, configurable)
- Nearest-neighbor upscaling with pixel-perfect scaling
- Post-processing pipeline:
  - CRT scanlines overlay
  - Temporal noise (seeded for consistency)
  - Subtle chromatic aberration
  - Palette quantization (16-32 colors, default 24)
  - Ordered dithering (Bayer 4x4 matrix)
  - Vignette effect
- 60fps performance target
- Debug mode toggle to disable post-processing

### Usage:
```typescript
import { PixelRenderer } from '@/rendering/PixelRenderer';

const renderer = new PixelRenderer(canvas, {
  bufferWidth: 320,
  bufferHeight: 200,
  scale: 2,
  paletteSize: 24,
  crtEnabled: true,
  seed: 42
});

// Draw to buffer
const ctx = renderer.getContext();
ctx.fillStyle = 'rgb(255, 0, 0)';
ctx.fillRect(10, 10, 50, 50);

// Render with post-processing
renderer.render();
```

---

## Deliverable B: ScenePanel Rendering ✅

### Files Created:
- `/src/scenes/types.ts` - Scene state types
- `/src/scenes/SceneRenderer.ts` - Scene rendering logic
- `/src/components/game/ScenePanelCanvas.tsx` - React wrapper component
- `/src/components/game/ScenePanel.jsx` - Updated to use canvas renderer

### Scene States:
1. **NORMAL** - Calm interrogation room (low fear)
2. **TENSE** - Increased tension (mid fear)
3. **MAX_FEAR** - Screen flicker, strong scanlines (high fear)
4. **EMPTY_CHAIR** - Subject gone, recorder still on
5. **CONFRONTATION** - Red/amber alert frame, subtle shake
6. **SILENCE** - No motion, only recorder blink

### Features:
- Layered sprite rendering (walls, table, lamp, subject)
- Procedural lighting (overhead, side, front)
- Dynamic state transitions based on game state
- Realistic proportions (not cartoon)

### Integration:
The ScenePanel is now integrated into `Game.jsx` and displays in the top-left panel of the game UI.

---

## Deliverable C: NPC Portraits ✅

### Files Created:
- `/src/portraits/types.ts` - Portrait type definitions
- `/src/portraits/PortraitGenerator.ts` - Procedural portrait generator
- `/src/components/game/PortraitCanvas.tsx` - React component for displaying portraits

### Features:
- **Deterministic generation** from seed string
- **Output sizes**: 96x96 and 64x64 variants
- **Facial features**:
  - Head shape (round, oval, square, angular)
  - Hair style (short, medium, long, bald, receding)
  - Eye shape and color
  - Nose type
  - Mouth type
  - Skin tone variations
- **Expression presets**: anxious, guarded, cold, legal, neutral
- **Lighting**: overhead, side, front
- **Pixel-realistic** style (not chibi/cartoon)

### Usage:
```tsx
import PortraitCanvas from '@/components/game/PortraitCanvas';

<PortraitCanvas
  seed="eliflet"
  expression="anxious"
  size={96}
/>
```

### Demo Page:
To create a demo page, add a route that generates 12 portraits with different seeds and expressions.

---

## Deliverable D: Asset Pixelizer Pipeline ✅

### Files Created:
- `/scripts/pixelize-portraits.js` - Node.js script for processing portrait images

### Features:
- Downscales input PNG/JPG to target size
- Palette quantization (16-32 colors)
- Ordered dithering
- Subtle CRT overlay
- Batch processing

### Usage:
```bash
# Install sharp first
npm install --save-dev sharp

# Basic usage
npm run pixelize

# With options
node scripts/pixelize-portraits.js \
  assets/portraits_src \
  assets/portraits_out \
  --size 96 \
  --palette 24 \
  --dither \
  --crt
```

### Workflow:
1. Place high-res portrait PNGs in `/assets/portraits_src/`
2. Run `npm run pixelize`
3. Processed portraits output to `/assets/portraits_out/`

---

## Integration Status

### ✅ Completed:
- PixelRenderer core system
- ScenePanel with 6 states
- Procedural portrait generator
- Asset pixelizer script
- Integration into Game.jsx UI

### 🔄 In Progress:
- Intro video/cinematic system
- Knesset API evidence feed

### 📝 Next Steps:
1. **Intro Video System**: Implement Canvas-based intro cinematic
   - Boot text animation
   - Character role cards using generated portraits
   - Flicker montage
   - Transition to game UI
   - Skip functionality (Enter/Space/Tap)

2. **Knesset API Evidence Feed** (optional):
   - Fetch from Official Knesset OData or Open Knesset API
   - Caching with ETag/If-Modified-Since
   - Normalize to EvidenceCard format
   - Dev visualization page

---

## Testing

### To Test Scene Rendering:
1. Run `npm run dev`
2. Navigate to the game
3. Observe the top-left panel showing the interrogation room
4. Change fear level to see state transitions

### To Test Portraits:
1. The portrait should appear in the center panel of the game UI
2. Expression changes based on fear level:
   - Low fear: neutral
   - Mid fear: guarded
   - High fear: anxious

### To Test Pixelizer:
1. Place test images in `assets/portraits_src/`
2. Run `npm run pixelize`
3. Check output in `assets/portraits_out/`

---

## Known Limitations

1. **TypeScript**: Some files are TypeScript but project uses JSX. Vite handles this, but for full TypeScript support, consider converting Game.jsx to Game.tsx.

2. **Portrait Quality**: Procedural portraits are functional but may need refinement for more realistic appearance. Consider using the asset pipeline for key characters.

3. **Performance**: Post-processing effects are optimized but may need adjustment on lower-end devices. Use `debugMode` prop to disable effects if needed.

4. **Scene Detail**: Current scene is simplified. Can be enhanced with more detail layers if needed.

---

## File Structure

```
src/
  rendering/          # Core pixel rendering pipeline
    types.ts
    palette.ts
    dithering.ts
    postProcessing.ts
    PixelRenderer.ts
    index.ts
  scenes/             # Scene rendering
    types.ts
    SceneRenderer.ts
  portraits/          # Portrait generation
    types.ts
    PortraitGenerator.ts
  components/game/
    ScenePanelCanvas.tsx
    PortraitCanvas.tsx
    ScenePanel.jsx    # Updated

scripts/
  pixelize-portraits.js

assets/
  portraits_src/      # Input directory for pixelizer
  portraits_out/      # Output directory
```

---

## Configuration

### Toggle CRT Effects:
```tsx
<ScenePanelCanvas
  debugMode={true}  // Disables all post-processing
/>
```

### Change Render Resolution:
```tsx
<ScenePanelCanvas
  width={400}
  height={300}
  scale={2}
/>
```

### Change Portrait Expression:
```tsx
<PortraitCanvas
  seed="character-name"
  expression="anxious"  // anxious | guarded | cold | legal | neutral
  size={96}
/>
```

