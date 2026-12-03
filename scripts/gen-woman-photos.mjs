// بازتولید عکسهای اصلی سایت با پرسونای یکسان «خانم دکتر زیبا»
// اجرا: bun scripts/gen-woman-photos.mjs  (رونویسی اجباری فایلها)
import ZAI from "z-ai-web-dev-sdk";
import fs from "fs";

const OUT = "public/images";
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

const STYLE =
  "professional dental photography, realistic photo, sharp focus, soft clinical lighting, modern luxury dental clinic in Tehran, Iran, natural skin texture, high quality, detailed, 8k";

/** پرسونای یکسان خانم دکتر در همهٔ عکسها تا چهره در تمام سایت ثابت بماند */
const DOCTOR =
  "the SAME beautiful Iranian female dentist in her late 30s: warm hazel eyes, perfectly shaped dark eyebrows, light olive skin, subtle elegant makeup, gentle confident smile showing perfect white teeth, soft beige satin hijab elegantly wrapped, crisp white medical coat over teal medical scrubs";

const jobs = [
  {
    name: "hero-doctor.png",
    size: "864x1152",
    prompt: `vertical portrait of ${DOCTOR}, standing with arms crossed facing camera, bright airy clinic with blurred dental chair and plants behind her, golden hour window light, ${STYLE}`,
  },
  {
    name: "doctor-consult.png",
    size: "1344x768",
    prompt: `${DOCTOR}, consulting a smiling young Iranian female patient sitting in a dental chair, doctor pointing at a panoramic dental X-ray on a modern screen, both smiling, ${STYLE}`,
  },
  {
    name: "treatment.png",
    size: "1344x768",
    prompt: `${DOCTOR}, wearing a white medical mask and gloves, treating a relaxed female patient lying in a modern dental chair under LED light, patient smiling comfortably, ${STYLE}`,
  },
  {
    name: "smile-1.png",
    size: "1024x1024",
    prompt: `close-up beauty portrait of a stunning young Iranian woman with long dark hair and glowing skin, wide radiant confident smile revealing flawless bright white ceramic veneers, tasteful modest styling, beige studio background, ${STYLE}`,
  },
  {
    name: "smile-2.png",
    size: "1024x1024",
    prompt: `close-up portrait of a gorgeous young Iranian woman wearing a stylish lilac scarf, brilliant white teeth after laser whitening treatment, joyful laughing smile, fresh glowing makeup, soft pastel clinic background, ${STYLE}`,
  },
  {
    name: "smile-3.png",
    size: "1024x1024",
    prompt: `elegant close-up portrait of a beautiful middle-aged Iranian woman wearing a chic dark hijab, perfect bright ceramic crown smile, graceful confident expression, warm modern clinic bokeh background, ${STYLE}`,
  },
  {
    name: "clinic-reception.png",
    size: "1344x768",
    prompt: `beautiful Iranian female receptionist in her late 20s with elegant cream hijab and warm smile at the front desk of a luxury modern dental clinic, teal and white interior design, green plants, soft daylight, ${STYLE}`,
  },
  {
    name: "clinic-interior.png",
    size: "1344x768",
    prompt: `interior of a modern luxury dental clinic treatment room in Tehran, spotless teal-accented dental chair, advanced equipment, indoor plants, warm natural light through large windows, no people, ${STYLE}`,
  },
];

const zai = await ZAI.create();
let ok = 0;
const TEN_MIN = 30 * 60 * 1000; // فایل تازهٔ همین جلسه را رد کن (ادامهپذیری)
for (const j of jobs) {
  const path = `${OUT}/${j.name}`;
  if (
    fs.existsSync(path) &&
    fs.statSync(path).size > 50000 &&
    Date.now() - fs.statSync(path).mtimeMs < TEN_MIN
  ) {
    console.log("skip (fresh)", j.name);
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
      console.log("OK", j.name, Math.round(fs.statSync(path).size / 1024), "KB", `(try ${a})`);
      ok++;
      done = true;
    } catch (e) {
      console.log("retry", a, j.name, String(e).slice(0, 120));
      await new Promise((r) => setTimeout(r, 2500 * a));
    }
  }
  if (!done) console.log("FAILED", j.name);
}
console.log(`done: ${ok}/${jobs.length}`);
process.exit(ok === jobs.length ? 0 : 1);
