import { useCallback } from "react";

export function useExportPdf() {
  return useCallback(async (node: HTMLElement, filename: string) => {
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
      import("html2canvas"),
      import("jspdf"),
    ]);
    const canvas = await html2canvas(node, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
      logging: false,
    });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({ unit: "pt", format: "a4", orientation: "portrait" });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const ratio = canvas.height / canvas.width;
    const imgW = pageW;
    const imgH = pageW * ratio;
    if (imgH <= pageH) {
      pdf.addImage(imgData, "PNG", 0, 0, imgW, imgH);
    } else {
      // multi-page
      let y = 0;
      const pxPerPt = canvas.width / pageW;
      const pageHpx = pageH * pxPerPt;
      const pageCanvas = document.createElement("canvas");
      pageCanvas.width = canvas.width;
      pageCanvas.height = pageHpx;
      const ctx = pageCanvas.getContext("2d")!;
      let first = true;
      while (y < canvas.height) {
        ctx.clearRect(0, 0, pageCanvas.width, pageCanvas.height);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
        ctx.drawImage(canvas, 0, -y);
        const data = pageCanvas.toDataURL("image/png");
        if (!first) pdf.addPage();
        pdf.addImage(data, "PNG", 0, 0, pageW, pageH);
        first = false;
        y += pageHpx;
      }
    }
    pdf.save(filename);
  }, []);
}
