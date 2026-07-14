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
    const fullH = pageW * ratio;

    // Fit-to-one-page threshold: if the rendered invoice is only slightly
    // taller than an A4 page (i.e. no real overflow from extra items),
    // scale it down so it fits on a single page. Only paginate when the
    // content genuinely overflows (e.g. many line items added).
    const singlePageTolerance = 1.15; // up to 15% taller still fits one page

    if (fullH <= pageH * singlePageTolerance) {
      const scale = Math.min(1, pageH / fullH);
      const imgW = pageW * scale;
      const imgH = fullH * scale;
      const x = (pageW - imgW) / 2;
      pdf.addImage(dataUrl, "PNG", x, 0, imgW, imgH);
    } else {
      // Genuine overflow — slice into multiple A4 pages at full width
      const imgW = pageW;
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
        pdf.addImage(data, "PNG", 0, 0, imgW, pageH);
        first = false;
        y += pageHpx;
      }
    }


    pdf.save(filename);
  }, []);
}
