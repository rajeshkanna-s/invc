import { useCallback } from "react";

export function useExportPdf() {
  return useCallback(async (node: HTMLElement, filename: string) => {
    const [{ toPng }, { jsPDF }] = await Promise.all([
      import("html-to-image"),
      import("jspdf"),
    ]);

    // html-to-image renders via SVG <foreignObject>, which supports modern CSS
    // (oklch, color-mix, etc.) that html2canvas cannot parse.
    const dataUrl = await toPng(node, {
      pixelRatio: 2,
      backgroundColor: "#ffffff",
      cacheBust: true,
    });

    // Load into an Image to read natural dimensions
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = dataUrl;
    });

    const pdf = new jsPDF({ unit: "pt", format: "a4", orientation: "portrait" });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const ratio = img.height / img.width;
    const imgW = pageW;
    const imgH = pageW * ratio;

    if (imgH <= pageH) {
      pdf.addImage(dataUrl, "PNG", 0, 0, imgW, imgH);
    } else {
      // Slice the image into A4-height pages
      const pxPerPt = img.width / pageW;
      const pageHpx = pageH * pxPerPt;
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = pageHpx;
      const ctx = canvas.getContext("2d")!;
      let y = 0;
      let first = true;
      while (y < img.height) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, -y);
        const data = canvas.toDataURL("image/png");
        if (!first) pdf.addPage();
        pdf.addImage(data, "PNG", 0, 0, pageW, pageH);
        first = false;
        y += pageHpx;
      }
    }

    pdf.save(filename);
  }, []);
}
