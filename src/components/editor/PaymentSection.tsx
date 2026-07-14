import { useState, useEffect } from "react";
import { Banknote, Check, CheckCircle2, CreditCard, GripVertical, Landmark, Receipt, Save, Smartphone, Wallet } from "lucide-react";
import { useInvoice } from "@/context/InvoiceContext";
import { Card, Select } from "./inputs";
import { lsGet, lsSet } from "@/hooks/useLocalStorage";
import { SAVED_PAYMENT_KEY } from "@/utils/savedProfileKeys";
import type { PaymentMethod, SealStyle, InvoiceStatus } from "@/types/invoice";

const STATUSES: InvoiceStatus[] = ["draft", "sent", "paid", "overdue"];

type MethodDef = { id: PaymentMethod; label: string; icon: React.ComponentType<{ className?: string }>; needsRef: boolean; refLabel: string };

const SEAL_PRESET_COLORS = ["#059669", "#dc2626", "#2563eb", "#7c3aed", "#0f172a", "#ea580c"];

type SealPreviewProps = { color: string };
const SEAL_STYLES: { id: SealStyle; label: string; preview: React.FC<SealPreviewProps> }[] = [
  {
    id: "classic",
    label: "Classic",
    preview: ({ color }) => (
      <div style={{ border: `2px double ${color}`, color, fontWeight: 900, fontSize: 9, letterSpacing: 1, padding: "3px 5px", borderRadius: 2 }}>PAID</div>
    ),
  },
  {
    id: "rounded",
    label: "Rounded",
    preview: ({ color }) => (
      <div style={{ border: `1.5px solid ${color}`, color, fontWeight: 900, fontSize: 9, letterSpacing: 1, padding: "3px 7px", borderRadius: 999 }}>PAID</div>
    ),
  },
  {
    id: "round",
    label: "Round",
    preview: ({ color }) => (
      <div style={{ width: 30, height: 30, border: `2px solid ${color}`, color, fontWeight: 900, fontSize: 8, letterSpacing: 1, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>PAID</div>
    ),
  },
  {
    id: "badge",
    label: "Badge",
    preview: ({ color }) => (
      <div style={{ width: 30, height: 30, border: `1.5px solid ${color}`, boxShadow: `inset 0 0 0 3px #fff, inset 0 0 0 4px ${color}`, color, fontWeight: 900, fontSize: 7, letterSpacing: 0.5, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>PAID</div>
    ),
  },
  {
    id: "ribbon",
    label: "Ribbon",
    preview: ({ color }) => (
      <div style={{ background: color, color: "#fff", fontWeight: 900, fontSize: 9, letterSpacing: 1, padding: "3px 8px" }}>PAID</div>
    ),
  },
];

const DEFAULT_METHODS: MethodDef[] = [
  { id: "cash", label: "Cash", icon: Banknote, needsRef: false, refLabel: "" },
  { id: "upi", label: "UPI", icon: Smartphone, needsRef: true, refLabel: "UPI Ref / Txn ID" },
  { id: "neft", label: "NEFT", icon: Landmark, needsRef: true, refLabel: "Bank Ref Number" },
  { id: "imps", label: "IMPS", icon: Landmark, needsRef: true, refLabel: "Bank Ref Number" },
  { id: "cheque", label: "Cheque", icon: Receipt, needsRef: true, refLabel: "Cheque Number" },
  { id: "card", label: "Card", icon: CreditCard, needsRef: true, refLabel: "Auth / Last 4" },
  { id: "other", label: "Other", icon: Wallet, needsRef: true, refLabel: "Reference" },
];

const ORDER_KEY = "saved-payment-order-v1";

export function PaymentSection() {
  const { invoice, dispatch } = useInvoice();
  const pay = invoice.payment ?? {};
  const [methods, setMethods] = useState<MethodDef[]>(() => {
    if (typeof window === "undefined") return DEFAULT_METHODS;
    const order = lsGet<PaymentMethod[] | null>(ORDER_KEY, null);
    if (!order?.length) return DEFAULT_METHODS;
    const byId = new Map(DEFAULT_METHODS.map((m) => [m.id, m]));
    const ordered = order.map((id) => byId.get(id)).filter(Boolean) as MethodDef[];
    const missing = DEFAULT_METHODS.filter((m) => !order.includes(m.id));
    return [...ordered, ...missing];
  });
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);

  const selected = methods.find((m) => m.id === pay.method);
  const isPaid = invoice.meta.status === "paid";

  useEffect(() => {
    lsSet(ORDER_KEY, methods.map((m) => m.id));
  }, [methods]);

  const setMethod = (id: PaymentMethod) => {
    dispatch({ type: "PATCH_PAYMENT", patch: { method: id } });
    if (!isPaid) dispatch({ type: "PATCH_META", patch: { status: "paid" } });
    if (!pay.paidDate) {
      const t = new Date();
      const iso = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
      dispatch({ type: "PATCH_PAYMENT", patch: { paidDate: iso } });
    }
  };

  const clearPayment = () => {
    dispatch({ type: "PATCH_PAYMENT", patch: { method: undefined, reference: undefined, paidDate: undefined } });
  };

  const onSaveDefaults = () => {
    lsSet(SAVED_PAYMENT_KEY, { method: pay.method, reference: pay.reference });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <Card
      title="Payment"
      right={
        <button
          type="button"
          onClick={onSaveDefaults}
          title="Save preferred method & order as default"
          className="inline-flex items-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
        >
          {saved ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
          {saved ? "Saved" : "Save as default"}
        </button>
      }
    >
      <div className="mb-3 grid gap-3 sm:grid-cols-2">
        <Select label="Status" value={invoice.meta.status} onChange={(v) => dispatch({ type: "PATCH_META", patch: { status: v as InvoiceStatus } })}>
          {STATUSES.map((s) => (
            <option key={s} value={s} className="capitalize">
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </Select>
      </div>

      <div className="mb-3 flex items-center justify-between">
        <div className="inline-flex items-center gap-2 text-sm text-slate-700">
          <CheckCircle2 className={`h-4 w-4 ${isPaid ? "text-emerald-600" : "text-slate-400"}`} />
          <span className={isPaid ? "font-semibold text-emerald-700" : ""}>
            {isPaid ? "Marked as PAID" : "Not paid yet"}
          </span>
        </div>
        {pay.method && (
          <button
            type="button"
            onClick={clearPayment}
            className="text-xs font-medium text-slate-500 hover:text-rose-600"
          >
            Clear
          </button>
        )}
      </div>

      {isPaid && (
        <>
          <p className="mb-2 text-xs text-slate-500">
            Drag to reorder your preferred methods, then click one to mark this invoice as paid.
          </p>

          <div className="flex flex-wrap gap-2">
            {methods.map((m, idx) => {
              const Icon = m.icon;
              const active = pay.method === m.id;
              const isDragging = dragIdx === idx;
              return (
                <button
                  key={m.id}
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    setDragIdx(idx);
                    e.dataTransfer.effectAllowed = "move";
                  }}
                  onDragOver={(e) => {
                    if (dragIdx === null || dragIdx === idx) return;
                    e.preventDefault();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragIdx === null || dragIdx === idx) return;
                    setMethods((cur) => {
                      const next = [...cur];
                      const [moved] = next.splice(dragIdx, 1);
                      next.splice(idx, 0, moved);
                      return next;
                    });
                    setDragIdx(null);
                  }}
                  onDragEnd={() => setDragIdx(null)}
                  onClick={() => setMethod(m.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition ${
                    active
                      ? "border-emerald-500 bg-emerald-50 text-emerald-800 shadow-sm"
                      : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50"
                  } ${isDragging ? "opacity-40" : ""}`}
                >
                  <GripVertical className="h-3.5 w-3.5 text-slate-400" />
                  <Icon className="h-4 w-4" />
                  {m.label}
                </button>
              );
            })}
          </div>
        </>
      )}

      {isPaid && (
        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/60 p-3">
          <label className="flex items-center justify-between gap-2 text-sm text-slate-700">
            <span className="inline-flex items-center gap-2 font-medium">
              <span className="inline-flex h-6 items-center rounded-md border border-emerald-500 bg-emerald-50 px-1.5 text-[10px] font-bold tracking-widest text-emerald-700">
                PAID
              </span>
              Show PAID seal on invoice
            </span>
            <input
              type="checkbox"
              checked={pay.seal?.enabled ?? false}
              onChange={(e) =>
                dispatch({
                  type: "PATCH_PAYMENT",
                  patch: {
                    seal: {
                      enabled: e.target.checked,
                      x: pay.seal?.x ?? 520,
                      y: pay.seal?.y ?? 760,
                      rotation: pay.seal?.rotation ?? -18,
                      style: pay.seal?.style ?? "classic",
                      color: pay.seal?.color ?? "#059669",
                    },
                  },
                })
              }
              className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
          </label>
          {pay.seal?.enabled && (
            <>
              <div className="mt-3">
                <span className="mb-1.5 block text-xs font-medium text-slate-600">Seal style</span>
                <div className="grid grid-cols-5 gap-2">
                  {SEAL_STYLES.map((s) => {
                    const active = (pay.seal?.style ?? "classic") === s.id;
                    const c = pay.seal?.color ?? "#059669";
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() =>
                          dispatch({
                            type: "PATCH_PAYMENT",
                            patch: {
                              seal: {
                                enabled: true,
                                x: pay.seal?.x ?? 520,
                                y: pay.seal?.y ?? 760,
                                rotation: pay.seal?.rotation ?? -18,
                                color: c,
                                style: s.id,
                              },
                            },
                          })
                        }
                        title={s.label}
                        className={`flex flex-col items-center gap-1 rounded-lg border p-2 transition ${
                          active ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200" : "border-slate-200 bg-white hover:border-emerald-300"
                        }`}
                      >
                        <s.preview color={c} />
                        <span className="text-[10px] font-medium text-slate-600">{s.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <span className="text-xs font-medium text-slate-600">Color</span>
                <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-1.5">
                  <input
                    type="color"
                    value={pay.seal?.color ?? "#059669"}
                    onChange={(e) =>
                      dispatch({
                        type: "PATCH_PAYMENT",
                        patch: {
                          seal: {
                            enabled: true,
                            x: pay.seal?.x ?? 520,
                            y: pay.seal?.y ?? 760,
                            rotation: pay.seal?.rotation ?? -18,
                            style: pay.seal?.style ?? "classic",
                            color: e.target.value,
                          },
                        },
                      })
                    }
                    className="h-7 w-9 cursor-pointer rounded"
                  />
                  <input
                    value={pay.seal?.color ?? "#059669"}
                    onChange={(e) =>
                      dispatch({
                        type: "PATCH_PAYMENT",
                        patch: {
                          seal: {
                            enabled: true,
                            x: pay.seal?.x ?? 520,
                            y: pay.seal?.y ?? 760,
                            rotation: pay.seal?.rotation ?? -18,
                            style: pay.seal?.style ?? "classic",
                            color: e.target.value,
                          },
                        },
                      })
                    }
                    className="w-24 bg-transparent px-1 font-mono text-xs outline-none"
                  />
                </div>
                <div className="ml-auto flex flex-wrap gap-1">
                  {SEAL_PRESET_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() =>
                        dispatch({
                          type: "PATCH_PAYMENT",
                          patch: {
                            seal: {
                              enabled: true,
                              x: pay.seal?.x ?? 520,
                              y: pay.seal?.y ?? 760,
                              rotation: pay.seal?.rotation ?? -18,
                              style: pay.seal?.style ?? "classic",
                              color: hex,
                            },
                          },
                        })
                      }
                      className="h-5 w-5 rounded-full border border-slate-300"
                      style={{ background: hex }}
                      title={hex}
                    />
                  ))}
                </div>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Drag the seal on the preview to place it anywhere on the invoice.
              </p>
            </>
          )}
        </div>
      )}

      <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/60 p-3">
        <label className="flex items-center justify-between gap-2 text-sm text-slate-700">
          <span className="inline-flex items-center gap-2 font-medium">
            <span className="inline-flex h-6 items-center rounded-md border border-indigo-500 bg-indigo-50 px-1.5 text-[10px] font-bold tracking-widest text-indigo-700">
              ADV
            </span>
            Advance / part payment already received
          </span>
          <input
            type="checkbox"
            checked={pay.advancePaid !== undefined}
            onChange={(e) =>
              dispatch({
                type: "PATCH_PAYMENT",
                patch: { advancePaid: e.target.checked ? (pay.advancePaid ?? 0) : undefined },
              })
            }
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
        </label>
        {pay.advancePaid !== undefined && (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-600">Label</span>
              <input
                type="text"
                value={pay.advanceLabel ?? ""}
                placeholder="Advance Paid"
                onChange={(e) =>
                  dispatch({ type: "PATCH_PAYMENT", patch: { advanceLabel: e.target.value } })
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-600">
                Amount ({invoice.meta.currency})
              </span>
              <input
                type="number"
                min={0}
                step="0.01"
                value={pay.advancePaid === 0 ? "" : pay.advancePaid}
                onChange={(e) => {
                  const raw = e.target.value;
                  const n = raw === "" ? 0 : Math.max(0, Number(raw) || 0);
                  dispatch({ type: "PATCH_PAYMENT", patch: { advancePaid: n } });
                }}
                onFocus={(e) => e.target.select()}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                placeholder="0.00"
              />
            </div>
            <p className="sm:col-span-2 -mt-1 text-xs text-slate-500">
              This amount is subtracted from the grand total to show the balance due.
            </p>
          </div>
        )}
      </div>






      {selected && isPaid && (
        <div className="mt-4 grid gap-3 rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 sm:grid-cols-2">
          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Paid on</span>
            <input
              type="date"
              value={pay.paidDate ?? ""}
              onChange={(e) => dispatch({ type: "PATCH_PAYMENT", patch: { paidDate: e.target.value } })}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>
          {selected.needsRef && (
            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-600">
                {selected.refLabel} <span className="text-slate-400">(optional)</span>
              </span>
              <input
                value={pay.reference ?? ""}
                placeholder={selected.refLabel}
                onChange={(e) => dispatch({ type: "PATCH_PAYMENT", patch: { reference: e.target.value } })}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
