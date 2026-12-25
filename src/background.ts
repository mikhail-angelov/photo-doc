import { ImageSegmenter } from "@mediapipe/tasks-vision";
import { getVisionFileset } from "./face";
import { fetchUint8WithProgress, type ProgressCallback } from "./progress";

const MODEL = "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/1/selfie_segmenter.tflite";
let segmenter: ImageSegmenter | undefined;

export async function removePhotoBackground(image: HTMLImageElement, progress: ProgressCallback): Promise<HTMLCanvasElement> {
  if (!segmenter) {
    const vision = await getVisionFileset(progress);
    const modelAssetBuffer = await fetchUint8WithProgress(MODEL, "Loading portrait model", progress);
    segmenter = await ImageSegmenter.createFromOptions(vision, {
      baseOptions: { modelAssetBuffer, delegate: "CPU" },
      outputConfidenceMasks: true
    });
  }

  // Bound mask memory on phone photos. Apply the mask at the original resolution.
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 1024 / Math.max(image.naturalWidth, image.naturalHeight));
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const result = segmenter.segment(canvas);
  try {
    const mask = result.confidenceMasks?.[0];
    if (!mask) throw new Error("Missing portrait mask");
    const scores = mask.getAsFloat32Array();
    const alpha = ctx.createImageData(mask.width, mask.height);
    for (let i = 0; i < scores.length; i++) {
      alpha.data[i * 4 + 3] = 255 * scores[i];
    }
    canvas.width = mask.width;
    canvas.height = mask.height;
    ctx.putImageData(alpha, 0, 0);
  } finally {
    result.close();
  }

  const output = document.createElement("canvas");
  output.width = image.naturalWidth;
  output.height = image.naturalHeight;
  const out = output.getContext("2d")!;
  out.drawImage(image, 0, 0);
  out.globalCompositeOperation = "destination-in";
  out.drawImage(canvas, 0, 0, output.width, output.height);
  return output;
}
