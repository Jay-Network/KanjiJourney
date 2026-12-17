import { createGradeHandler } from "@/lib/sentence-grader-server";

// jworks:154's sentence grader (Gemma on the VM), reached from the kanji-web container on n8n_web.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const POST = createGradeHandler({
  base: process.env.KANJI_GRADER_URL ?? "http://172.19.0.1:11452",
  ipHeader: process.env.KANJI_TIP_IP_HEADER,
});
