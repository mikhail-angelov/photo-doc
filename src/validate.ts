import type { FaceAnalysis } from "./face";
import { t } from "./language";
import type { PhotoSpec } from "./specs";

export type Check = {
  level: "warn" | "fail";
  text: string;
};

export function validatePhoto(face: FaceAnalysis | null, source: HTMLImageElement | null, spec: PhotoSpec): Check[] {
  if (!source) return [];
  const checks: Check[] = [];
  if (!face) {
    checks.push({ level: "fail", text: t("Не удалось найти лицо. Настройте кадр вручную.", "Face not found. Adjust the crop manually.") });
  }
  if (source.naturalWidth < spec.widthPx || source.naturalHeight < spec.heightPx) {
    checks.push({ level: "warn", text: t("Разрешение исходного фото ниже выбранного.", "Source resolution is lower than the output size.") });
  }
  for (const text of face?.warnings ?? []) checks.push({ level: "warn", text });
  return checks;
}
