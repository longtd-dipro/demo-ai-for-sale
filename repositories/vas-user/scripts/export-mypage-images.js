#!/usr/bin/env node
/**
 * Export all images used in mypage: download remote URLs and copy local assets
 * to /Users/taiyang57/Downloads/mypage-images
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

const OUT_DIR = '/Users/taiyang57/Downloads/mypage-images';
const PROJECT_ROOT = path.resolve(__dirname, '..');

// All image URLs referenced in app/mypage and lib (seminar, event, fallback, avatar)
const IMAGE_URLS = [
  // dummy-seminar-data.ts SEMINAR_THUMBNAILS
  'https://images.unsplash.com/photo-1540575467063-178bf50e2f42?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1591115765373-52026a967938?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1573164713988-8665fc963095?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1511578314322-379afb476865?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=600&h=400&fit=crop&q=80',
  'https://images.unsplash.com/photo-1543269865-cbf427effbad?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=600&h=400&fit=crop',
  // Fallback used in checkout, events
  'https://images.unsplash.com/photo-1540317580384-e5d43616b9aa?q=80&w=200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1540317580384-e5d43616b9aa?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?q=80&w=400&auto=format&fit=crop',
  // mypage/page.tsx avatar
  'https://i.pravatar.cc/150?img=47',
];

function download(url) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    protocol.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      const redirect = res.statusCode >= 300 && res.statusCode < 400 && res.headers.location;
      if (redirect) {
        download(redirect).then(resolve).catch(reject);
        return;
      }
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    }).on('error', reject);
  });
}

function getExtension(url) {
  try {
    const pathname = new URL(url).pathname;
    const ext = path.extname(pathname).toLowerCase();
    if (['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext)) return ext;
  } catch (_) {}
  return '.jpg';
}

async function main() {
  if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  }
  console.log('Output directory:', OUT_DIR);

  const seen = new Set();
  let index = 0;
  for (const url of IMAGE_URLS) {
    const key = url.split('?')[0];
    if (seen.has(key)) continue;
    seen.add(key);
    index++;
    const ext = getExtension(url);
    const name = `mypage-image-${String(index).padStart(2, '0')}${ext}`;
    const filePath = path.join(OUT_DIR, name);
    try {
      const buf = await download(url);
      fs.writeFileSync(filePath, buf);
      console.log('Downloaded:', name);
    } catch (err) {
      console.error('Failed', name, err.message);
    }
  }

  const publicFiles = ['placeholder.svg', 'placeholder-logo.svg', 'icon.svg'];
  for (const f of publicFiles) {
    const src = path.join(PROJECT_ROOT, 'public', f);
    if (fs.existsSync(src)) {
      const dest = path.join(OUT_DIR, f);
      fs.copyFileSync(src, dest);
      console.log('Copied:', f);
    }
  }

  const listPath = path.join(OUT_DIR, '_sources.txt');
  const list = [
    'Images exported from mypage (app/mypage + lib)',
    'Remote: seminar thumbnails, event fallbacks, avatar',
    'Local: public/placeholder.svg, placeholder-logo.svg, icon.svg',
    '',
    ...IMAGE_URLS,
  ].join('\n');
  fs.writeFileSync(listPath, list);
  console.log('Wrote:', '_sources.txt');
  console.log('Done.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
