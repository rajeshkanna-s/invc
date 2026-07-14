import { useCallback } from "react";

/**
 * Multi-page PDF export.
 * - Measures cut candidates in the DOM (rows / blocks marked with data-pdf-row / data-pdf-block)
 * - Never slices a row in half
 * - Adds top/bottom margins on pages 2+
 * - Draws a per-page footer (custom text + "Page N of M")
 */
export function useExportPdf() {
  return useCallback(async (node: HTMLElement, filename: string) => {
    const [{ toPng }, { jsPDF }] = await Promise.all([
      import("html-to-image"),
      import("jspdf"),
    ]);

    // ---- 1. Read footer preferences from data attributes on the node ----
    const footerText = node.getAttribute("data-pdf-footer-text") ?? "";
    const showFooter = node.getAttribute("data-pdf-show-footer") !== "false";

    // ---- 2. Collect cut candidates in DOM px (bottoms relative to node top) ----
    const nodeRect = node.getBoundingClientRect();
    const nodeTop = nodeRect.top;
    const nodeHeightDom = node.scrollHeight;

    const candidates = new Set<number>([0, nodeHeightDom]);
    node.querySelectorAll<HTMLElement>("[data-pdf-row], [data-pdf-block]").forEach((el) => {
      const r = el.getBoundingClientRect();
      const bottom = r.bottom - nodeTop;
      const top = r.top - nodeTop;
      candidates.add(Math.max(0, Math.floor(top)));
      candidates.add(Math.max(0, Math.ceil(bottom)));
    });
    const cutPoints = Array.from(candidates).sort((a, b) => a - b);

    // ---- 3. Hide the in-document footer during capture (we draw per-page in jsPDF) ----
    const footerEl = node.querySelector<HTMLElement>("[data-pdf-footer]");
    const prevFooterVis = footerEl?.style.visibility ?? "";
    if (footerEl) footerEl.style.visibility = "hidden";

    let dataUrl: string;
    try {
      dataUrl = await toPng(node, {
        pixelRatio: 2,
        backgroundColor: "#ffffff",
        cacheBust: true,
      });
    } finally {
      if (footerEl) footerEl.style.visibility = prevFooterVis;
    }

    // ---- 4. Load rendered image ----
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = dataUrl;
    });

    const pdf = new jsPDF({ unit: "pt", format: "a4", orientation: "portrait" });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();

    // px-per-pt scale (image is 2x pixelRatio; node width maps to pageW pt)
    const domToPt = pageW / node.offsetWidth;              // 1 DOM px = X pt
    const imgToDom = node.offsetWidth / img.width;          // 1 img px = X DOM px
    const domToImg = 1 / imgToDom;                          // 1 DOM px = X img px

    // Margins in pt for pages after first, plus bottom-safe area on every page
    const topMarginPt = 32;
    const bottomMarginPt = 40; // reserves space for the per-page footer text

    // Fit-on-one-page shortcut when content is only slightly taller than A4
    const fullHPt = nodeHeightDom * domToPt;
    const singlePageTolerance = 1.08;
    if (fullHPt <= pageH * singlePageTolerance) {
      const scale = Math.min(1, (pageH - bottomMarginPt) / fullHPt);
      const imgW = pageW * scale;
      const imgH = fullHPt * scale;
      const x = (pageW - imgW) / 2;
      pdf.addImage(dataUrl, "PNG", x, 0, imgW, imgH);
      drawFooter(pdf, 1, 1, footerText, showFooter, pageW, pageH);
      pdf.save(filename);
      return;
    }

    // ---- 5. Compute page breaks at safe DOM-px cut points ----
    const pageContentPtFirst = pageH - bottomMarginPt;
    const pageContentPtRest = pageH - topMarginPt - bottomMarginPt;

    const breaks: { startDom: number; endDom: number }[] = [];
    let cursor = 0;
    let isFirst = true;
    while (cursor < nodeHeightDom - 0.5) {
      const availPt = isFirst ? pageContentPtFirst : pageContentPtRest;
      const availDom = availPt / domToPt;
      const targetEnd = cursor + availDom;
      // Largest cut candidate <= targetEnd but > cursor
      let bestCut = -1;
      for (const c of cutPoints) {
        if (c <= cursor) continue;
        if (c > targetEnd + 0.5) break;
        bestCut = c;
      }
      // If nothing fits (huge row), hard-cut at targetEnd
      const endDom = bestCut > cursor + 4 ? bestCut : Math.min(nodeHeightDom, targetEnd);
      // Cap at document end
      const clampedEnd = Math.min(endDom, nodeHeightDom);
      breaks.push({ startDom: cursor, endDom: clampedEnd });
      cursor = clampedEnd;
      isFirst = false;
    }

    // ---- 6. Slice image into pages and draw ----
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;
    const totalPages = breaks.length;
    breaks.forEach((b, i) => {
      const startImg = Math.floor(b.startDom * domToImg);
      const endImg = Math.ceil(b.endDom * domToImg);
      const sliceHpx = Math.max(1, endImg - startImg);
      canvas.width = img.width;
      canvas.height = sliceHpx;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, -startImg);
      const sliceData = canvas.toDataURL("image/png");
      if (i > 0) pdf.addPage();
      const yOffsetPt = i === 0 ? 0 : topMarginPt;
      const drawWPt = pageW;
      const drawHPt = sliceHpx * imgToDom * domToPt;
      pdf.addImage(sliceData, "PNG", 0, yOffsetPt, drawWPt, drawHPt);
      drawFooter(pdf, i + 1, totalPages, footerText, showFooter, pageW, pageH);
    });

    pdf.save(filename);
  }, []);
}

function drawFooter(
  pdf: import("jspdf").jsPDF,
  page: number,
  total: number,
  text: string,
  showText: boolean,
  pageW: number,
  pageH: number
) {
  const y = pageH - 20;
  pdf.setDrawColor(226, 232, 240); // slate-200
  pdf.setLineWidth(0.5);
  pdf.line(40, y - 10, pageW - 40, y - 10);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(120, 120, 120);
  if (showText && text) pdf.text(text, 40, y);
  pdf.text(`Page ${page} of ${total}`, pageW - 40, y, { align: "right" });
}
