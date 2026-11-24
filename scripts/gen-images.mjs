// Generate before/after pairs + Instagram-style photos for the clinic site
import ZAI from "z-ai-web-dev-sdk";
import fs from "fs";

const OUT = "public/images";
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

const BASE = "professional dental photography, realistic photo, sharp focus, soft clinical lighting, Iranian person, modest, dental clinic in Tehran, natural skin, high quality, detailed";

const jobs = [
  // ---- Before/After pair 1: young woman (yellow stained + gaps) ----
  {
    name: "ba-1-before.png",
    size: "864x1152",
    prompt: `extreme close-up of the smile of a young Iranian woman wearing a teal headscarf, BEFORE dental treatment: yellow stained teeth with visible spacing and slightly crooked front teeth, hesitant thin smile, ${BASE}`,
  },
  {
    name: "ba-1-after.png",
    size: "864x1152",
    prompt: `extreme close-up of the smile of the same young Iranian woman wearing a teal headscarf, AFTER dental treatment: bright white perfectly aligned ceramic veneers, wide radiant confident smile, flawless lips, ${BASE}`,
  },
  // ---- Before/After pair 2: man 35 (chipped + coffee stains) ----
  {
    name: "ba-2-before.png",
    size: "864x1152",
    prompt: `extreme close-up of the smile of an Iranian man in his 30s wearing a dark suit, BEFORE dental treatment: chipped front tooth with coffee stains and dark cavity between teeth, closed-lip embarrassed smile, ${BASE}`,
  },
  {
    name: "ba-2-after.png",
    size: "864x1152",
    prompt: `extreme close-up of the smile of the same Iranian man in his 30s wearing a dark suit, AFTER dental treatment: restored bright white natural teeth, perfect bite, confident broad smile, ${BASE}`,
  },
  // ---- Before/After pair 3: teenage girl (braces) ----
  {
    name: "ba-3-before.png",
    size: "864x1152",
    prompt: `close-up of the smile of an Iranian teenage girl with dark hair, BEFORE orthodontic treatment: crowded crooked teeth with metal braces on, shy smile, ${BASE}`,
  },
  {
    name: "ba-3-after.png",
    size: "864x1152",
    prompt: `close-up of the smile of the same Iranian teenage girl with dark hair, AFTER orthodontic treatment: braces removed, straight white aligned teeth, joyful confident smile, ${BASE}`,
  },
  // ---- Instagram-style clinic photos ----
  {
    name: "insta-1.png",
    size: "1024x1024",
    prompt: `modern luxury dental clinic reception in Tehran, smiling Iranian female receptionist wearing elegant hijab at the front desk, teal and white interior design, green plants, soft daylight, Instagram-style photo, high quality, detailed, ${BASE}`,
  },
  {
    name: "insta-2.png",
    size: "1024x1024",
    prompt: `happy Iranian child patient about 8 years old sitting proudly in a modern dental chair showing perfect teeth with big smile and thumbs up, friendly female dentist in hijab clapping in background, colorful kid-friendly dental clinic, Instagram-style photo, high quality, ${BASE}`,
  },
  {
    name: "insta-3.png",
    size: "1024x1024",
    prompt: `beautiful Iranian woman wearing stylish hijab taking a selfie-style photo with bright joyful smile showing perfect white teeth right after dental treatment, modern dental clinic with LED lights bokeh in background, Instagram-style photo, high quality, ${BASE}`,
  },
];

const zai = await ZAI.create();
let ok = 0;
for (const j of jobs) {
  const path = `${OUT}/${j.name}`;
  if (fs.existsSync(path) && fs.statSync(path).size > 50000) {
    console.log("skip (exists)", j.name);
    ok++;
    continue;
  }
  let done = false;
  for (let a = 1; a <= 3 && !done; a++) {
    try {
      const r = await zai.images.generations.create({ prompt: j.prompt, size: j.size });
      const b64 = r?.data?.[0]?.base64;
      if (!b64) throw new Error("empty base64");
      fs.writeFileSync(path, Buffer.from(b64, "base64"));
      console.log("✓", j.name, Math.round(fs.statSync(path).size / 1024), "KB");
      ok++;
      done = true;
    } catch (e) {
      console.error(`attempt ${a} failed for ${j.name}:`, e.message);
      if (a < 3) await new Promise((s) => setTimeout(s, 1500 * a));
    }
  }
}
console.log(`DONE ${ok}/${jobs.length}`);
