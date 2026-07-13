import { useEffect, useRef, useState } from "react";
import { useInvoice } from "@/context/InvoiceContext";

export function SignatureUpload() {
  const { invoice, dispatch } = useInvoice();
  const [mode, setMode] = useState<"upload" | "draw">("upload");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);

  const onUpload = (file: File | null) => {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => dispatch({ type: "PATCH", patch: { signatureDataUrl: r.result as string } });
    r.readAsDataURL(file);
  };

  useEffect(() => {
    if (mode !== "draw") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
  }, [mode]);

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const commit = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    dispatch({ type: "PATCH", patch: { signatureDataUrl: canvas.toDataURL("image/png") } });
  };

  const clearDraw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    dispatch({ type: "PATCH", patch: { signatureDataUrl: undefined } });
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2 text-xs">
        <button
          className={`rounded border px-2 py-1 ${mode === "upload" ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
          onClick={() => setMode("upload")}
          type="button"
        >
          Upload
        </button>
        <button
          className={`rounded border px-2 py-1 ${mode === "draw" ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
          onClick={() => setMode("draw")}
          type="button"
        >
          Draw
        </button>
        {invoice.signatureDataUrl && (
          <button
            className="ml-auto text-destructive hover:underline"
            type="button"
            onClick={() => dispatch({ type: "PATCH", patch: { signatureDataUrl: undefined } })}
          >
            Remove
          </button>
        )}
      </div>
      {mode === "upload" ? (
        <div className="space-y-2">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => onUpload(e.target.files?.[0] ?? null)}
            className="text-xs"
          />
          {invoice.signatureDataUrl && (
            <img
              src={invoice.signatureDataUrl}
              alt="Signature"
              className="max-h-24 rounded border border-border bg-white p-2"
            />
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <canvas
            ref={canvasRef}
            width={400}
            height={120}
            className="w-full touch-none rounded border border-border bg-white"
            onPointerDown={(e) => {
              drawing.current = true;
              const ctx = e.currentTarget.getContext("2d")!;
              const p = pos(e);
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
            }}
            onPointerMove={(e) => {
              if (!drawing.current) return;
              const ctx = e.currentTarget.getContext("2d")!;
              const p = pos(e);
              ctx.lineTo(p.x, p.y);
              ctx.stroke();
            }}
            onPointerUp={() => {
              drawing.current = false;
              commit();
            }}
            onPointerLeave={() => {
              if (drawing.current) {
                drawing.current = false;
                commit();
              }
            }}
          />
          <button type="button" onClick={clearDraw} className="text-xs text-muted-foreground hover:underline">
            Clear
          </button>
        </div>
      )}
    </div>
  );
}
