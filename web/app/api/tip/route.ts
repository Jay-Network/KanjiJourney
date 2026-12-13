import { createTipHandler } from "@/lib/tip-server";
import { ollamaTipModel } from "@/lib/tip-model";
import { classStatusReader, shadowWriter } from "@/lib/tip-records";

export const runtime = "nodejs";
export const POST = createTipHandler({
  generate: ollamaTipModel(process.env.KANJI_TIP_MODEL_URL, process.env.KANJI_TIP_MODEL_NAME),
  trustedIpHeader: process.env.KANJI_TIP_IP_HEADER,
  isClassLive: classStatusReader(process.env.KANJI_TIP_CLASS_STATUS_FILE),
  shadow: shadowWriter(process.env.KANJI_TIP_SHADOW_DIR),
});
