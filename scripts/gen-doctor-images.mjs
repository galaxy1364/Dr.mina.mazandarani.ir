import ZAI from "z-ai-web-dev-sdk";
import fs from "fs";
import path from "path";

const BASE = path.resolve(process.cwd(), "public/images/hero-doctor.webp");
const OUT = "/tmp/gen";
fs.mkdirSync(OUT, { recursive: true });

const dataUrl = `data:image/webp;base64,${fs.readFileSync(BASE).toString("base64")}`;

const IDENTITY =
  "The exact same young Iranian female dentist from the reference photo: identical face, " +
  "light brown hair tied back, white medical coat over teal scrub top, warm confident smile. " +
  "Keep her facial features 100% identical to the reference.";

const TASKS = [
  {
    name: "dr-chairside",
    size: "1344x768",
    prompt:
      IDENTITY +
      " Scene: she wears a light blue surgical mask and transparent safety glasses, standing beside a reclined adult patient in a dental chair, treating the patient's teeth with a dental mirror and probe; overhead LED dental lamp on, modern bright dental clinic interior, photorealistic professional healthcare photography, sharp focus, natural lighting, high quality, detailed",
  },
  {
    name: "dr-whitening",
    size: "1344x768",
    prompt:
      IDENTITY +
      " Scene: she performs a professional LED teeth whitening procedure — patient reclined with open mouth and protective yellow-tinted goggles, she holds a whitening handpiece, a bright blue LED whitening lamp above the patient's mouth, modern clinic, photorealistic professional photography, high quality, detailed",
  },
  {
    name: "dr-ortho",
    size: "1344x768",
    prompt:
      IDENTITY +
      " Scene: she holds a large orthodontic braces demonstration model and points at it while explaining the treatment plan to a seated adult patient; both smiling, modern consultation room with dental chair in background, photorealistic professional photography, high quality, detailed",
  },
  {
    name: "dr-kids",
    size: "1344x768",
    prompt:
      IDENTITY +
      " Scene: she gently examines the teeth of a happy smiling 8-year-old child sitting in the dental chair, child gives thumbs up, friendly pediatric corner with soft colors in background, photorealistic professional healthcare photography, high quality, detailed",
  },
  {
    name: "dr-cleaning",
    size: "1344x768",
    prompt:
      IDENTITY +
      " Scene: close-up of her gloved hands using an ultrasonic scaler on the front teeth of a reclined patient, she wears mask and safety glasses and leans in with focused precision, modern clinic, photorealistic professional macro healthcare photography, high quality, detailed",
  },
  {
    name: "dr-xray",
    size: "864x1152",
    prompt:
      IDENTITY +
      " Scene: vertical portrait — she stands at a large monitor showing a panoramic dental X-ray, pointing at the screen while a patient looks on, dim clinical lighting from the screen glow, modern clinic, photorealistic professional photography, high quality, detailed",
  },
  {
    name: "dr-portrait-2",
    size: "864x1152",
    prompt:
      IDENTITY +
      " Scene: vertical confident portrait — arms crossed, standing in a modern treatment room with dental chair and equipment softly blurred behind her, bright airy lighting, photorealistic professional portrait photography, high quality, detailed",
  },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const zai = await ZAI.create();
  let done = 0;
  for (const t of TASKS) {
    const out = path.join(OUT, `${t.name}.png`);
    if (fs.existsSync(out) && fs.statSync(out).size > 30000) {
      console.log("skip (exists):", t.name);
      done++;
      continue;
    }
    let ok = false;
    for (let attempt = 1; attempt <= 3 && !ok; attempt++) {
      try {
        const res = await zai.images.generations.edit({
          prompt: t.prompt,
          images: [{ url: dataUrl }],
          size: t.size,
        });
        const b64 = res?.data?.[0]?.base64;
        if (!b64) throw new Error("empty response");
        fs.writeFileSync(out, Buffer.from(b64, "base64"));
        console.log("OK:", t.name, fs.statSync(out).size, "bytes");
        ok = true;
        done++;
      } catch (e) {
        console.error(`FAIL ${t.name} attempt ${attempt}:`, e?.message ?? e);
        await sleep(8000 * attempt);
      }
    }
    await sleep(4000);
  }
  console.log(`done ${done}/${TASKS.length}`);
  process.exit(done === TASKS.length ? 0 : 1);
}

main().catch((e) => {
  console.error("fatal:", e?.message ?? e);
  process.exit(1);
});
