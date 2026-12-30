# Image Converter API

Serverless image conversion API built with Sharp and Vercel. Convert, resize, and transform images on-the-fly using URL parameters.

## Features

- ✅ Format conversion (JPEG, PNG, WebP, AVIF, GIF, TIFF)
- ✅ Resize and crop with multiple fit modes
- ✅ Image filters (blur, sharpen, grayscale, etc.)
- ✅ Color adjustments (brightness, saturation, hue, gamma)
- ✅ Transformations (rotate, flip, flop)
- ✅ Rate limiting (100 requests/minute per IP)
- ✅ CDN caching (1 year cache headers)
- ✅ Max 3000x3000px dimensions

## Deployment

### Quick Deploy to Vercel

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
cd image-converter-api
vercel
```

3. Follow prompts and you're live!

### Manual Setup

```bash
# Install dependencies
npm install

# Run locally
vercel dev

# Deploy to production
vercel --prod
```

## Usage

Base URL: `https://your-domain.vercel.app/api/convert`

### Required Parameter

- `url` - Source image URL (must be publicly accessible)

### Resize & Crop Parameters

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `width` | number | Target width in pixels | `800` |
| `height` | number | Target height in pixels | `600` |
| `fit` | string | How to fit image in dimensions | `cover`, `contain`, `fill`, `inside`, `outside` |
| `position` | string | Crop position | `center`, `top`, `bottom`, `left`, `right`, `top left`, etc. |
| `withoutEnlargement` | boolean | Prevent upscaling | `true`, `false` |

### Format & Quality

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `format` | string | Output format | `jpeg`, `png`, `webp`, `avif`, `gif`, `tiff` |
| `quality` | number | Quality (1-100) | `80` |

### Filters & Effects

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `blur` | number | Blur amount (0.3-1000) | `5` |
| `sharpen` | number | Sharpen sigma | `2` |
| `grayscale` | boolean | Convert to grayscale | `true` |
| `negate` | boolean | Invert colors | `true` |
| `normalize` | boolean | Normalize contrast | `true` |

### Transformations

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `rotate` | number | Rotation angle in degrees | `90`, `180`, `270` |
| `flip` | boolean | Flip vertically | `true` |
| `flop` | boolean | Flip horizontally | `true` |

### Color Adjustments

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `brightness` | number | Brightness multiplier | `1.5` (50% brighter) |
| `saturation` | number | Saturation multiplier | `0.5` (50% less saturated) |
| `hue` | number | Hue rotation in degrees | `90` |
| `gamma` | number | Gamma correction (1.0-3.0) | `2.2` |
| `tint` | string | Tint color (hex or name) | `#FF0000`, `red` |

## Examples

### Basic Resize
```
/api/convert?url=https://example.com/image.jpg&width=800&height=600
```

### Convert to WebP with Quality
```
/api/convert?url=https://example.com/image.jpg&format=webp&quality=85
```

### Resize and Crop to Cover
```
/api/convert?url=https://example.com/image.jpg&width=1200&height=630&fit=cover&position=top
```

### Grayscale and Blur
```
/api/convert?url=https://example.com/image.jpg&grayscale=true&blur=3
```

### Rotate and Format
```
/api/convert?url=https://example.com/image.jpg&rotate=90&format=png
```

### Complex Transformation
```
/api/convert?url=https://example.com/image.jpg
  &width=1000
  &height=1000
  &fit=cover
  &format=webp
  &quality=90
  &sharpen=1.5
  &brightness=1.2
  &saturation=1.1
```

### Sports Banner Example (ESPN Use Case)
```
/api/convert?url=https://cdn.espn.com/team-logo.png
  &width=800
  &height=400
  &fit=contain
  &format=webp
  &quality=85
  &position=center
```

## Response

The API returns the transformed image directly with appropriate Content-Type headers:
- `Content-Type: image/[format]`
- `Cache-Control: public, max-age=31536000, immutable`

## Error Handling

| Status | Error |
|--------|-------|
| 400 | Missing URL, invalid URL, or invalid image |
| 429 | Rate limit exceeded (100 req/min) |
| 500 | Processing error |

Error responses are JSON:
```json
{
  "error": "Error message",
  "message": "Detailed error description"
}
```

## Rate Limiting

- 100 requests per minute per IP address
- Resets every minute
- Returns 429 status when exceeded

## Limitations

- Maximum dimensions: 3000x3000 pixels
- Serverless function timeout: 10 seconds
- Source images must be publicly accessible URLs
- No authentication required (rate limited)

## Performance Tips

1. Use WebP format for best compression/quality ratio
2. Set appropriate quality (80-85 is usually optimal)
3. Cache transformed images on your CDN
4. Use `fit=cover` with specific dimensions for consistent layouts
5. The API includes 1-year cache headers - Vercel's CDN will cache responses

## Local Development

```bash
# Install dependencies
npm install

# Start local dev server
vercel dev

# API will be available at:
# http://localhost:3000/api/convert
```

## Tech Stack

- **Sharp** - High-performance image processing
- **Vercel** - Serverless deployment and CDN
- **Node.js 18+** - Runtime

## License

MIT

## Support

For issues or questions, check the Sharp documentation: https://sharp.pixelplumbing.com/

Built by [Garrett Siegel](https://garrettsiegel.com/).
