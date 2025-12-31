import sharp from 'sharp';

// Simple in-memory rate limiter (resets on cold start)
const rateLimiter = new Map();
const RATE_LIMIT = 100; // requests per minute per IP
const RATE_WINDOW = 60 * 1000; // 1 minute

// Max dimensions to prevent abuse
const MAX_DIMENSION = 3000;

function checkRateLimit(ip) {
  const now = Date.now();
  const userRequests = rateLimiter.get(ip) || [];
  
  // Remove old requests outside the time window
  const recentRequests = userRequests.filter(time => now - time < RATE_WINDOW);
  
  if (recentRequests.length >= RATE_LIMIT) {
    return false;
  }
  
  recentRequests.push(now);
  rateLimiter.set(ip, recentRequests);
  return true;
}

function parseBoolean(value) {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
}

function parseNumber(value, defaultValue = undefined) {
  const num = Number(value);
  return isNaN(num) ? defaultValue : num;
}

export default async function handler(req, res) {
  // Get IP for rate limiting
  const ip = req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown';
  
  // Check rate limit
  if (!checkRateLimit(ip)) {
    return res.status(429).json({ error: 'Rate limit exceeded. Max 100 requests per minute.' });
  }
  
  const { url, ...params } = req.query;
  
  // Validate URL parameter
  if (!url) {
    return res.status(400).json({ error: 'Missing required parameter: url' });
  }
  
  try {
    // Fetch the source image
    const response = await fetch(url);
    
    if (!response.ok) {
      return res.status(400).json({ error: `Failed to fetch image: ${response.statusText}` });
    }
    
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.startsWith('image/')) {
      return res.status(400).json({ error: 'URL does not point to a valid image' });
    }
    
    const imageBuffer = Buffer.from(await response.arrayBuffer());
    
    // Initialize Sharp
    let transformer = sharp(imageBuffer);
    
    // Get metadata to validate dimensions
    const metadata = await transformer.metadata();
    
    // Parse resize parameters
    const width = parseNumber(params.width);
    const height = parseNumber(params.height);
    
    // Validate max dimensions
    if ((width && width > MAX_DIMENSION) || (height && height > MAX_DIMENSION)) {
      return res.status(400).json({ 
        error: `Maximum dimension is ${MAX_DIMENSION}px` 
      });
    }
    
    // Apply resize with fit options
    if (width || height) {
      const resizeOptions = {
        width,
        height,
        fit: params.fit || 'cover',
        position: params.position || 'center',
        withoutEnlargement: parseBoolean(params.withoutEnlargement) || false
      };
      transformer = transformer.resize(resizeOptions);
    }
    
    // Apply rotation
    if (params.rotate) {
      const angle = parseNumber(params.rotate, 0);
      transformer = transformer.rotate(angle);
    }
    
    // Apply flip/flop
    if (parseBoolean(params.flip)) {
      transformer = transformer.flip();
    }
    if (parseBoolean(params.flop)) {
      transformer = transformer.flop();
    }
    
    // Apply blur
    if (params.blur) {
      const blurAmount = parseNumber(params.blur);
      if (blurAmount >= 0.3 && blurAmount <= 1000) {
        transformer = transformer.blur(blurAmount);
      }
    }
    
    // Apply sharpen
    if (params.sharpen) {
      const sharpenAmount = parseNumber(params.sharpen);
      if (sharpenAmount) {
        transformer = transformer.sharpen(sharpenAmount);
      }
    }
    
    // Apply grayscale
    if (parseBoolean(params.grayscale)) {
      transformer = transformer.grayscale();
    }
    
    // Apply negate
    if (parseBoolean(params.negate)) {
      transformer = transformer.negate();
    }
    
    // Apply normalize
    if (parseBoolean(params.normalize)) {
      transformer = transformer.normalize();
    }
    
    // Apply gamma
    if (params.gamma) {
      const gammaValue = parseNumber(params.gamma);
      if (gammaValue >= 1.0 && gammaValue <= 3.0) {
        transformer = transformer.gamma(gammaValue);
      }
    }
    
    // Apply modulate (brightness, saturation, hue)
    const modulateOptions = {};
    if (params.brightness) {
      modulateOptions.brightness = parseNumber(params.brightness);
    }
    if (params.saturation) {
      modulateOptions.saturation = parseNumber(params.saturation);
    }
    if (params.hue) {
      modulateOptions.hue = parseNumber(params.hue);
    }
    if (Object.keys(modulateOptions).length > 0) {
      transformer = transformer.modulate(modulateOptions);
    }
    
    // Apply tint
    if (params.tint) {
      transformer = transformer.tint(params.tint);
    }
    
    // Apply format conversion
    const format = params.format || metadata.format || 'jpeg';
    const quality = parseNumber(params.quality, 80);
    
    switch (format.toLowerCase()) {
      case 'jpeg':
      case 'jpg':
        transformer = transformer.jpeg({ quality });
        break;
      case 'png':
        transformer = transformer.png({ quality });
        break;
      case 'webp':
        transformer = transformer.webp({ quality });
        break;
      case 'avif':
        transformer = transformer.avif({ quality });
        break;
      case 'tiff':
        transformer = transformer.tiff({ quality });
        break;
      case 'gif':
        transformer = transformer.gif();
        break;
      default:
        transformer = transformer.jpeg({ quality });
    }
    
    // Convert to buffer
    const outputBuffer = await transformer.toBuffer();
    
    // Set caching headers (1 year)
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('Content-Type', `image/${format}`);
    res.setHeader('Content-Length', outputBuffer.length);
    
    // Send the image
    res.status(200).send(outputBuffer);
    
  } catch (error) {
    console.error('Image conversion error:', error);
    return res.status(500).json({ 
      error: 'Failed to process image',
      message: error.message 
    });
  }
}
