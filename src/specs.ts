import { t } from "./language";

export type PhotoSpec = {
  id: string;
  label: string;
  widthPx: number;
  heightPx: number;
  background: string;
  targetHeadRatio: number;
  targetEyeLineRatio: number;
};

export const SPECS: PhotoSpec[] = [
  {
    id: "ru_passport_35x45",
    label: t("Паспорт РФ · 35 × 45 мм", "Russian passport · 35 × 45 mm"),
    widthPx: Math.round((35 / 25.4) * 300),
    heightPx: Math.round((45 / 25.4) * 300),
    background: "#ffffff",
    targetHeadRatio: 0.76,
    targetEyeLineRatio: 0.43
  },
  {
    id: "eu_35x45",
    label: t("Фото 35 × 45 мм", "ID · 35 × 45 mm"),
    widthPx: Math.round((35 / 25.4) * 300),
    heightPx: Math.round((45 / 25.4) * 300),
    background: "#ffffff",
    targetHeadRatio: 0.74,
    targetEyeLineRatio: 0.42
  },
  {
    id: "us_2x2",
    label: t("Фото 2 × 2 дюйма", "2 × 2 inches"),
    widthPx: 600,
    heightPx: 600,
    background: "#ffffff",
    targetHeadRatio: 0.62,
    targetEyeLineRatio: 0.41
  },
  {
    id: "square_1000",
    label: t("Квадрат · 1000 × 1000 пикс.", "Square · 1000 × 1000 px"),
    widthPx: 1000,
    heightPx: 1000,
    background: "#ffffff",
    targetHeadRatio: 0.62,
    targetEyeLineRatio: 0.41
  }
];
