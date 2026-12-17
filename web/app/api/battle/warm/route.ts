import { createWarmHandler } from "@/lib/sentence-grader-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const POST = createWarmHandler({ base: process.env.KANJI_GRADER_URL ?? "http://172.19.0.1:11452" });
