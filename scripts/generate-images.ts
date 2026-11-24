import ZAI from 'z-ai-web-dev-sdk';
import fs from 'fs';
import path from 'path';

const OUT_DIR = path.join(process.cwd(), 'public', 'images');

interface Job {
  file: string;
  size: string;
  prompt: string;
}

const jobs: Job[] = [
  {
    file: 'hero-doctor.png',
    size: '864x1152',
    prompt:
      'Photorealistic portrait photograph of a real Iranian female dentist with distinctly Persian facial features, wearing an elegant beige Iranian-style hijab and crisp white medical coat, warm genuine smile, arms crossed confidently, standing in a modern bright dental clinic in Tehran Iran, soft bokeh background with turquoise Persian-tile-inspired accent wall and modern dental equipment, natural window lighting, 85mm lens, professional healthcare photography, high quality, detailed',
  },
  {
    file: 'doctor-consult.png',
    size: '1344x768',
    prompt:
      'Photorealistic candid photo inside a modern Tehran dental clinic: Iranian female dentist with Persian features wearing beige hijab and white coat showing a dental x-ray on a large monitor to a smiling Iranian female patient wearing a stylish headscarf, both engaged in friendly discussion, turquoise Persian-tile-inspired accent in background, bright natural light, documentary healthcare photography, high quality, detailed',
  },
  {
    file: 'clinic-interior.png',
    size: '1344x768',
    prompt:
      'Photorealistic interior of a modern upscale dental clinic in Tehran Iran: pristine white dental chair with teal accents, subtle Persian design elements with turquoise tile-inspired feature wall and delicate Persian geometric pattern on glass partition, indoor plants, daylight through large window, clean luxury medical interior, photorealistic architectural photography, high quality, detailed',
  },
  {
    file: 'clinic-reception.png',
    size: '1344x768',
    prompt:
      'Photorealistic modern dental clinic reception in Tehran Iran: Iranian female receptionist with Persian features wearing an elegant headscarf greeting warmly behind a sleek white desk, teal accent wall with subtle Persian geometric pattern, comfortable waiting armchairs, warm ambient lighting, indoor plants, professional interior photography, high quality, detailed',
  },
  {
    file: 'treatment.png',
    size: '1344x768',
    prompt:
      'Photorealistic photo in a modern Tehran dental clinic: Iranian female dentist with Persian features wearing beige hijab, surgical mask and gloves, gently treating a relaxed Iranian female patient wearing a headscarf lying in a modern dental chair, bright clean interior with teal accents and subtle Persian tile-inspired decor, professional healthcare photography, high quality, detailed',
  },
  {
    file: 'smile-1.png',
    size: '1024x1024',
    prompt:
      'Photorealistic close-up of a young Iranian woman with distinctly Persian features and a radiant bright white smile showing perfect healthy straight teeth, dark eyebrows, natural makeup, soft studio lighting, clean white background, photorealistic dental photography, high quality, detailed',
  },
  {
    file: 'smile-2.png',
    size: '1024x1024',
    prompt:
      'Photorealistic close-up of an Iranian man in his thirties with distinctly Persian features and a neat short beard, confident bright white smile, healthy perfect teeth, soft studio lighting, clean light background, photorealistic dental photography, high quality, detailed',
  },
  {
    file: 'smile-3.png',
    size: '1024x1024',
    prompt:
      'Photorealistic close-up of an elegant Iranian woman around forty with distinctly Persian features and a radiant white smile, perfect healthy teeth, wearing a chic light headscarf, soft natural lighting, clean background, photorealistic dental photography, high quality, detailed',
  },
];

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const zai = await ZAI.create();
  const results: { file: string; ok: boolean; note?: string }[] = [];

  for (const job of jobs) {
    const outPath = path.join(OUT_DIR, job.file);
    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 10000) {
      results.push({ file: job.file, ok: true, note: 'cached' });
      console.log(`skip (exists): ${job.file}`);
      continue;
    }
    let ok = false;
    for (let attempt = 1; attempt <= 3 && !ok; attempt++) {
      try {
        const res = await zai.images.generations.create({
          prompt: job.prompt,
          size: job.size,
        });
        const b64 = res?.data?.[0]?.base64;
        if (!b64) throw new Error('empty base64');
        fs.writeFileSync(outPath, Buffer.from(b64, 'base64'));
        console.log(`done: ${job.file} (${Math.round(fs.statSync(outPath).size / 1024)} KB)`);
        ok = true;
      } catch (e) {
        console.error(`attempt ${attempt} failed for ${job.file}:`, e instanceof Error ? e.message : e);
        await new Promise((r) => setTimeout(r, 1500 * attempt));
      }
    }
    results.push({ file: job.file, ok, note: ok ? undefined : 'FAILED after 3 attempts' });
  }

  const failed = results.filter((r) => !r.ok);
  console.log('SUMMARY:', JSON.stringify(results, null, 2));
  if (failed.length > 0) process.exit(1);
}

main().catch((e) => {
  console.error('FATAL', e);
  process.exit(1);
});
