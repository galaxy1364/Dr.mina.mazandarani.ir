/**
 * راه‌انداز سرور production — مقادیر محرمانه فقط از .env محلی (ردیابی‌نشده در مخزن)
 * مصرف: bun scripts/start-prod.mjs
 */
import { loadEnvConfig } from "@next/env";
import { createRequire } from "node:module";

process.env.NODE_ENV = process.env.NODE_ENV || "production";
// خواندن .env از ریشهٔ پروژه؛ متغیرهای موجود override نمی‌شوند
loadEnvConfig(process.cwd());

const require = createRequire(import.meta.url);
require("../.next/standalone/server.js");
