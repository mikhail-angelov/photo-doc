import { setupAnalytics, track } from "./analytics";
import { t } from "./language";
import { SPECS } from "./specs";
import {
  PhotoDocIntroElement,
  PhotoDocStageElement,
  PhotoDocToolbarElement,
  definePhotoDocComponents,
  type PhotoDocWarning
} from "./components";
import { drawSourcePreview, renderOutput } from "./render";
import { validatePhoto } from "./validate";
import type { ProgressCallback, ProgressEvent } from "./progress";
import { UI_EVENTS } from "./ui-events";
import { createDefaultTransform, createInitialState } from "./app-state";
import { bindCanvasInteractions } from "./interactions";

const loadFace = () => import("./face");
const loadBackground = () => import("./background");

type AppElements = {
  appShell: HTMLElement;
  intro: PhotoDocIntroElement;
  toolbar: PhotoDocToolbarElement;
  stage: PhotoDocStageElement;
};

let els: AppElements;

definePhotoDocComponents();

function getElements(root: ParentNode): AppElements {
  return {
    appShell: byId<HTMLElement>(root, "appShell"),
    intro: root.querySelector<PhotoDocIntroElement>("photo-doc-intro") ?? missing("photo-doc-intro"),
    toolbar: root.querySelector<PhotoDocToolbarElement>("photo-doc-toolbar") ?? missing("photo-doc-toolbar"),
    stage: root.querySelector<PhotoDocStageElement>("photo-doc-stage") ?? missing("photo-doc-stage")
  };
}

const state = createInitialState();

let hideProgressTimer: number | null = null;
let isProcessing = false;
let backgroundWarning: PhotoDocWarning | null = null;

let adjusted = false;
const fileError = byId<HTMLElement>(document, "fileError");
fileError.onclick = () => { fileError.hidden = true; };
init(document);
setupAnalytics();

function init(root: ParentNode) {
  els = getElements(root);
  els.toolbar.setSpecs(SPECS);
  bindEvents();
  syncControls();
  redraw();
}

function bindEvents() {
  els.intro.addEventListener(UI_EVENTS.fileSelected, async (event) => {
    const { file, camera } = detail<{ file: File; camera: boolean }>(event);
    await loadFile(file, camera);
  });

  els.toolbar.addEventListener(UI_EVENTS.specChange, (event) => {
    state.spec = SPECS.find((s) => s.id === detail<{ specId: string }>(event).specId) ?? SPECS[0];
    track("format_changed", { format: state.spec.id });
    redraw();
  });

  els.toolbar.addEventListener(UI_EVENTS.backgroundChange, (event) => {
    track("background_changed", { format: state.spec.id, action: "color" });
    state.bgColor = detail<{ color: string }>(event).color;
    redraw();
  });

  els.toolbar.addEventListener(UI_EVENTS.bgRemovalChange, async (event) => {
    state.useBgRemoval = detail<{ enabled: boolean }>(event).enabled;
    track("background_changed", { format: state.spec.id, action: "removal", background: state.useBgRemoval });
    if (state.sourceImage) {
      setProcessing(true);
      try {
        await prepareForeground(0, 100);
        finishProgress(t("Фон обновлён", "Background updated"));
      } finally {
        setProcessing(false);
      }
    }
    redraw();
  });

  els.toolbar.addEventListener(UI_EVENTS.autoFitChange, (event) => {
    state.autoFit = detail<{ enabled: boolean }>(event).enabled;
    track("crop_adjusted", { format: state.spec.id, action: "auto_fit", auto_fit: state.autoFit });
    redraw();
  });

  els.toolbar.addEventListener(UI_EVENTS.guidesChange, (event) => {
    state.showGuides = detail<{ enabled: boolean }>(event).enabled;
    redraw();
  });

  els.toolbar.addEventListener(UI_EVENTS.toggleOriginal, toggleOriginalOnMobile);
  els.stage.addEventListener(UI_EVENTS.toggleOriginal, toggleOriginalOnMobile);
  els.toolbar.addEventListener(UI_EVENTS.reuploadRequest, () => els.intro.openFilePicker());
  els.toolbar.addEventListener(UI_EVENTS.downloadRequest, downloadCanvas);
  els.toolbar.addEventListener(UI_EVENTS.statusClick, () => {
    els.toolbar.toggleWarnings();
  });

  bindCanvasInteractions(els.stage.outputCanvas, state, () => {
    if (!adjusted) {
      track("crop_adjusted", { format: state.spec.id, action: "pan_zoom_rotate" });
      adjusted = true;
    }
    redraw();
  });
}

async function loadFile(file: File, camera: boolean) {
  const started = performance.now();
  const format = state.spec.id;
  track("photo_selected", { format, source: camera ? "camera" : "file" });
  fileError.hidden = true;
  setProcessing(true);
  try {
    const image = new Image();
    const url = URL.createObjectURL(file);
    try {
      image.src = url;
      await image.decode();
    } catch {
      track("photo_error", { format, stage: "decode" });
      showError(t("Не удалось открыть фото. Попробуйте JPG или PNG.", "Cannot open photo. Try a JPG or PNG."));
      return;
    } finally {
      URL.revokeObjectURL(url);
    }

    backgroundWarning = null;
    adjusted = false;
    state.sourceImage = image;
    state.face = null;
    state.foregroundImage = null;
    state.showOriginalOnMobile = false;
    resetManualTransform();
    redraw();
    window.scrollTo(0, 0);

    const analyze = t("Выравниваем фото", "Aligning photo");
    showProgress(analyze, "", 8);
    try {
      const { analyzeFace } = await loadFace();
      state.face = await analyzeFace(image, scaleProgress(8, state.useBgRemoval ? 44 : 88, analyze));
    } catch (error) {
      console.warn("Alignment failed", error);
    }
    if (!state.face) track("photo_error", { format, stage: "alignment" });

    await prepareForeground(52, 44);
    finishProgress(t("Готово", "Done"));
    redraw();
    const ms = performance.now() - started;
    track("editor_ready", {
      format, background: state.foregroundImage !== state.sourceImage,
      duration: ms < 3000 ? "under_3s" : ms < 10000 ? "3_to_10s" : "over_10s"
    });
  } finally {
    setProcessing(false);
  }
}

function showError(message: string) {
  fileError.textContent = message;
  fileError.hidden = false;
  window.setTimeout(() => { fileError.hidden = true; }, 6000);
}

async function prepareForeground(progressBase: number, progressSpan: number) {
  if (!state.sourceImage) return;
  backgroundWarning = null;
  state.foregroundImage = state.sourceImage;
  if (!state.useBgRemoval) return;

  const label = t("Удаляем фон", "Removing background");
  showProgress(label, "", progressBase);
  try {
    const { removePhotoBackground } = await loadBackground();
    state.foregroundImage = await removePhotoBackground(state.sourceImage, scaleProgress(progressBase, progressSpan, label));
  } catch (error) {
    console.warn("Background removal failed", error);
    state.useBgRemoval = false;
    track("photo_error", { format: state.spec.id, stage: "background" });
    backgroundWarning = {
      level: "warn",
      text: t("Не удалось удалить фон. Сохранён исходный фон.", "Background removal failed. The original background was kept.")
    };
  }
}

function redraw() {
  syncControls();
  els.appShell.classList.toggle("has-image", Boolean(state.sourceImage));
  const sourceCanvas = els.stage.sourceCanvas;
  const outputCanvas = els.stage.outputCanvas;

  if (state.sourceImage) {
    drawSourcePreview(sourceCanvas, state.sourceImage, state.face);
    sourceCanvas.style.aspectRatio = `${sourceCanvas.width} / ${sourceCanvas.height}`;
    els.stage.setSourceMeta(`${state.sourceImage.naturalWidth}×${state.sourceImage.naturalHeight}px`);
  } else {
    emptyCanvas(sourceCanvas, t("Выберите фото", "Upload a photo"));
    sourceCanvas.style.aspectRatio = `${sourceCanvas.width} / ${sourceCanvas.height}`;
    els.stage.setSourceMeta(t("Нет фото", "no photo"));
  }

  if (state.foregroundImage) {
    renderOutput(outputCanvas, {
      foregroundImage: state.foregroundImage,
      face: state.face,
      spec: state.spec,
      background: state.bgColor,
      transform: state.transform,
      autoFit: state.autoFit,
      showGuides: state.showGuides
    });
    outputCanvas.style.aspectRatio = `${outputCanvas.width} / ${outputCanvas.height}`;
    els.stage.setOutputMeta(`${state.spec.widthPx}×${state.spec.heightPx}px`);
  } else {
    outputCanvas.width = state.spec.widthPx;
    outputCanvas.height = state.spec.heightPx;
    emptyCanvas(outputCanvas, t("Здесь будет результат", "The result will appear here"));
    outputCanvas.style.aspectRatio = `${outputCanvas.width} / ${outputCanvas.height}`;
    els.stage.setOutputMeta(`${state.spec.widthPx}×${state.spec.heightPx}px`);
  }

  renderWarnings();
}

function renderWarnings() {
  const checks = validatePhoto(state.face, state.sourceImage, state.spec);

  const combined = backgroundWarning ? [backgroundWarning, ...checks] : checks;
  const hasFail = combined.some((check) => check.level === "fail");
  const hasWarn = combined.some((check) => check.level === "warn");

  if (!state.sourceImage) {
    setStatus(t("Выберите фото.", "Upload a photo."), "neutral");
  } else if (hasFail) {
    setStatus(t("Проверьте кадрирование вручную", "Check the crop manually"), "fail");
  } else if (hasWarn) {
    setStatus(t(`Предупреждения (${combined.length})`, `Warnings (${combined.length})`), "warn");
  } else {
    setStatus(t("Проверьте кадр перед скачиванием.", "Basic checks passed."), "ok");
  }

  els.toolbar.setWarnings(combined);
}

function downloadCanvas() {
  if (!state.foregroundImage || isProcessing) return;
  try {
    const exportCanvas = document.createElement("canvas");
    renderOutput(exportCanvas, {
      foregroundImage: state.foregroundImage,
      face: state.face,
      spec: state.spec,
      background: state.bgColor,
      transform: state.transform,
      autoFit: state.autoFit,
      showGuides: false
    });

    const name = `doc-photo-${state.spec.id}-${Date.now()}.png`;
    const a = document.createElement("a");
    a.download = name;
    a.href = exportCanvas.toDataURL("image/png");
    a.click();
    track("png_download", { format: state.spec.id, background: state.useBgRemoval, auto_fit: state.autoFit });
  } catch {
    track("photo_error", { format: state.spec.id, stage: "export" });
    showError(t("Не удалось сохранить PNG.", "Could not save PNG."));
  }
}

function syncControls() {
  els.intro.setProcessing(isProcessing);
  els.toolbar.setState({
    specId: state.spec.id,
    background: state.bgColor,
    useBgRemoval: state.useBgRemoval,
    autoFit: state.autoFit,
    showGuides: state.showGuides,
    showOriginalOnMobile: state.showOriginalOnMobile,
    processing: isProcessing,
    canDownload: Boolean(state.foregroundImage)
  });
  els.stage.setShowOriginalMobile(state.showOriginalOnMobile);
  els.stage.setProcessing(isProcessing);
}

function toggleOriginalOnMobile() {
  state.showOriginalOnMobile = !state.showOriginalOnMobile;
  syncControls();
}

function resetManualTransform() {
  state.transform = createDefaultTransform();
}

function emptyCanvas(canvas: HTMLCanvasElement, label: string) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#f7fafc";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#6f8398";
  ctx.font = `${Math.max(16, canvas.width / 36)}px system-ui`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, canvas.width / 2, canvas.height / 2);
}

function setBusy(text: string) {
  setStatus(text, "neutral");
}

function setProcessing(processing: boolean) {
  isProcessing = processing;
  syncControls();
}

function showProgress(label: string, detail = "", percent?: number) {
  if (hideProgressTimer !== null) {
    window.clearTimeout(hideProgressTimer);
    hideProgressTimer = null;
  }
  els.stage.setProgressVisible(true);
  updateProgress({ label, detail, percent });
}

function updateProgress(event: ProgressEvent) {
  if (hideProgressTimer !== null) {
    window.clearTimeout(hideProgressTimer);
    hideProgressTimer = null;
  }

  els.stage.setProgressVisible(true);
  if (typeof event.percent === "number" && Number.isFinite(event.percent)) {
    els.stage.setProgressPercent(event.percent);
  } else {
    els.stage.setProgressPercent(null);
  }

  setBusy(`${event.label}${event.detail ? ` — ${event.detail}` : ""}`);
}

function finishProgress(label: string) {
  updateProgress({ label, detail: "", percent: 100 });
  hideProgressTimer = window.setTimeout(() => {
    els.stage.setProgressVisible(false);
  }, 1400);
}

function scaleProgress(base: number, span: number, label: string): ProgressCallback {
  return (event) => {
    updateProgress({
      label,
      percent: typeof event.percent === "number" ? base + (event.percent / 100) * span : undefined
    });
  };
}

function setStatus(text: string, level: "neutral" | "ok" | "warn" | "fail") {
  els.toolbar.setStatus(text, level);
}

function byId<T extends HTMLElement>(root: ParentNode, id: string): T {
  const el = root.querySelector(`#${id}`);
  if (!el) throw new Error(`Element #${id} not found`);
  return el as T;
}

function missing(selector: string): never {
  throw new Error(`Element ${selector} not found`);
}

function detail<T>(event: Event): T {
  return (event as CustomEvent<T>).detail;
}
