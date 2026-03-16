# Hero Background Image

Place your hero background image here as:

```
hero-bg.jpg
```

The image should show a kitchen scene with a gas stove/appliance.

**Recommended specifications:**
- Format: JPG or WebP
- Dimensions: 1920x1080 or similar (16:9 ratio)
- File size: < 500KB (optimized for web)
- Style: Professional kitchen/home interior

---

# Product Images

Place your product images here as:

```
9kg.png
14kg.png
19kg.png
48kg.png
```

**Important:** Images should show ONLY the gas cylinder - no text or prices baked in.

**Recommended specifications:**
- Format: PNG with transparent background
- Dimensions: 400x400px or 600x600px (square)
- File size: < 100KB per image
- Style: Clean product shot, centered cylinder
- Background: Transparent or white

**Why no text in images:**
- Prices change dynamically
- Sizes are rendered as text
- Images can be reused
- Better internationalization
- Proper separation of concerns

---

# Value Section Images

Place your value section images here as:

```
value-bg.jpg
cylinder-large.png
```

**value-bg.jpg:**
- Format: JPG
- Dimensions: 1920x1080 or larger
- Style: Soft cloudy/textured background, light colors
- File size: < 300KB
- Purpose: Background for value proposition section

**cylinder-large.png:**
- Format: PNG with transparent background
- Dimensions: 800x800px or larger
- Style: Large product shot with Hot Gas branding
- Background: Transparent
- File size: < 200KB
- Purpose: Foreground hero product image

---

**Currently used in:**
- `src/app/sections/hero-section.component.ts` (hero-bg.jpg)
- `src/app/sections/products-section.component.ts` (product PNGs)
- `src/app/sections/value-section.component.ts` (value-bg.jpg, cylinder-large.png)

**Path references:**
```html
background-image: url('/images/hero-bg.jpg')
<img src="/images/9kg.png" />
<img src="/images/cylinder-large.png" />
```
