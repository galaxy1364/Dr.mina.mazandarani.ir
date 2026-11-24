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
      'Professional portrait photograph of a friendly Iranian female dentist wearing an elegant beige hijab and pristine white medical coat, standing confidently with arms crossed in a modern bright dental clinic, warm genuine smile, teal and white interior with soft bokeh background, natural window lighting, photorealistic, high quality, detailed, 85mm lens',
  },
  {
    file: 'doctor-consult.png',
    size: '1344x768',
    prompt:
      'Iranian female dentist in beige hijab and white coat showing a dental x-ray on a monitor to a smiling female patient sitting in a modern dental clinic consultation room, both engaged in friendly discussion, bright teal and white interior, photorealistic, professional photography, high quality, detailed',
  },
  {
    file: 'clinic-interior.png',
    size: '1344x768',
    prompt:
      'Modern luxury dental clinic treatment room, pristine white dental chair with teal accents, large window with daylight, indoor plants, minimalist design, clean glossy surfaces, advanced dental equipment, photorealistic architectural photography, high quality, detailed',
  },
  {
    file: 'clinic-reception.png',
    size: '1344x768',
    prompt:
      'Modern dental clinic reception and waiting area, elegant white desk with teal accent wall, comfortable armchairs, warm ambient lighting, indoor plants, minimalist luxury interior design, photorealistic architectural photography, high quality, detailed',
  },
  {
    file: 'treatment.png',
    size: '1344x768',
    prompt:
      'Female dentist wearing beige hijab, surgical mask and gloves treating a relaxed patient in a modern dental chair, focused and gentle, bright modern dental clinic with teal accents, photorealistic professional healthcare photography, high quality, detailed',
  },
  {
    file: 'smile-1.png',
    size: '1024x1024',
    prompt:
      'Close-up beauty photograph of a young middle eastern woman with a perfect bright white smile showing healthy straight teeth, natural makeup, soft studio lighting, clean white background, photorealistic dental photography, high quality, detailed',
  },
  {
    file: 'smile-2.png',
    size: '1024x1024',
    prompt:
      'Close-up photograph of a middle eastern man in his thirties with a confident bright white smile, healthy perfect teeth, short beard, soft studio lighting, clean light background, photorealistic dental photography, high quality, detailed',
  },
  {
    file: 'smile-3.png',
    size: '1024x1024',
    prompt:
      'Close-up photograph of an elegant middle eastern woman around forty with a radiant white smile, perfect teeth, wearing subtle headscarf, soft natural lighting, clean background, photorealistic dental photography, high quality, detailed',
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
