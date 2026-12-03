// ویرایش عکس واقعی خانم دکتر → سه صحنهٔ حرفهای سایت (حفظ چهرهٔ واقعی)
// اجرا: bun scripts/edit-doctor-photos.mjs
import ZAI from "z-ai-web-dev-sdk";
import fs from "fs";

const SRC = "upload/Screenshot_20261204_021050_Gallery.jpg";
const OUT = "public/images";

const dataUrl = `data:image/jpeg;base64,${fs.readFileSync(SRC).toString("base64")}`;

/** شرح ثابت: حفظ کامل چهرهٔ واقعی خانم دکتر */
const KEEP =
  "keep her exact same real face, same smile, same hairstyle and same makeup completely unchanged";

const jobs = [
  {
    name: "hero-doctor.png",
    size: "864x1152",
    prompt: `Transform this photo into a professional portrait of a dignified female dentist: ${KEEP}, dress her in an elegant crisp white medical doctor coat over a tasteful teal medical top, standing confidently facing the camera in a modern luxury dental clinic, blurred dental chair and green plants and soft daylight in the background, remove the candle and cake and the second person completely, professional dental photography, sharp focus, realistic, high quality, 8k`,
  },
  {
    name: "doctor-consult.png",
    size: "1344x768",
    prompt: `Transform this photo into a dental consultation scene: ${KEEP}, the female dentist in an elegant crisp white medical coat stands beside a dental chair and points at a panoramic dental X-ray on a modern display screen, a smiling Iranian female patient sits in the chair, bright modern luxury dental clinic interior, remove the candle and cake and the second person from the original photo, professional dental photography, sharp focus, realistic, high quality`,
  },
  {
    name: "treatment.png",
    size: "1344x768",
    prompt: `Transform this photo into a dental treatment scene: ${KEEP}, the female dentist in an elegant crisp white medical coat wearing a white medical mask and sterile gloves treats a relaxed female patient lying in a modern dental chair under LED operation light, patient smiling comfortably, bright modern luxury dental clinic, remove the candle and cake and the second person from the original photo, professional dental photography, sharp focus, realistic, high quality`,
  },
];

const zai = await ZAI.create();
let ok = 0;
for (const j of jobs) {
  const path = `${OUT}/${j.name}`;
  let done = false;
  for (let a = 1; a <= 3 && !done; a++) {
    try {
      const r = await zai.images.generations.edit({
        prompt: j.prompt,
        images: [{ url: dataUrl }],
        size: j.size,
      });
      const b64 = r?.data?.[0]?.base64;
      if (!b64) throw new Error("empty base64");
      fs.writeFileSync(path, Buffer.from(b64, "base64"));
      console.log("OK", j.name, Math.round(fs.statSync(path).size / 1024), "KB", `(try ${a})`);
      ok++;
      done = true;
    } catch (e) {
      console.log("retry", a, j.name, String(e).slice(0, 140));
      await new Promise((r) => setTimeout(r, 3000 * a));
    }
  }
  if (!done) console.log("FAILED", j.name);
}
console.log(`done: ${ok}/${jobs.length}`);
process.exit(ok === jobs.length ? 0 : 1);
