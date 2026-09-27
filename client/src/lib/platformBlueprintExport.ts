export type BlueprintExportFormat = "png" | "pdf";

const EXPORT_BASENAME = "cone-drill-platform-architecture-blueprint";
const MAX_EXPORT_EDGE_PX = 4400;
const MIN_PIXEL_RATIO = 1.5;
const MAX_PIXEL_RATIO = 3;

export function getBlueprintExportFilename(format: BlueprintExportFormat, basename = EXPORT_BASENAME) {
  return `${basename}.${format}`;
}

export function getBlueprintExportPixelRatio(width: number, height: number) {
  const longestEdge = Math.max(width, height, 1);
  const ratio = MAX_EXPORT_EDGE_PX / longestEdge;
  return Math.max(MIN_PIXEL_RATIO, Math.min(MAX_PIXEL_RATIO, ratio));
}

function downloadDataUrl(dataUrl: string, filename: string) {
  const link = document.createElement("a");
  link.download = filename;
  link.href = dataUrl;
  link.click();
}

export async function exportBlueprintNode(node: HTMLElement, format: BlueprintExportFormat, basename = EXPORT_BASENAME) {
  const width = Math.ceil(node.scrollWidth);
  const height = Math.ceil(node.scrollHeight);
  const pixelRatio = getBlueprintExportPixelRatio(width, height);
  const { toPng } = await import("html-to-image");
  const imageDataUrl = await toPng(node, {
    backgroundColor: "#050907",
    cacheBust: true,
    pixelRatio,
    skipFonts: true,
    width,
    height,
    quality: 1,
    style: {
      transform: "scale(1)",
      transformOrigin: "top left",
    },
  });

  if (format === "png") {
    downloadDataUrl(imageDataUrl, getBlueprintExportFilename("png", basename));
    return imageDataUrl;
  }

  const { jsPDF } = await import("jspdf");
  const orientation = width > height ? "landscape" : "portrait";
  const pdf = new jsPDF({
    orientation,
    unit: "px",
    format: [width, height],
    compress: true,
  });
  pdf.addImage(imageDataUrl, "PNG", 0, 0, width, height, undefined, "FAST");
  pdf.save(getBlueprintExportFilename("pdf", basename));
  return imageDataUrl;
}
