"use client";
import { useState } from "react";
import { sampleSizes } from "@/lib/tools/sampleSize";

// Free public calculator (Simon's yes, 2 Jan 2027): the same code the Methodology Builder uses.
export default function SampleSizeCalculator() {
  const [population, setPopulation] = useState("200");
  const [unknown, setUnknown] = useState(false);
  const [confidence, setConfidence] = useState(95);
  const [margin, setMargin] = useState(5);
  const [rate, setRate] = useState("");

  const N = unknown ? null : Number(String(population).replace(/[^0-9]/g, ""));
  const valid = unknown || (Number.isFinite(N) && N >= 2);
  const result = valid ? sampleSizes({ population: N, confidence, margin: margin / 100 }) : null;
  const r = Number(rate);
  const invite = result && r > 0 && r <= 100 ? Math.ceil(result.recommended.n / (r / 100)) : null;

  const field = "mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-[15px]";
  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Population size (N)
          <input className={field} inputMode="numeric" value={population} disabled={unknown}
            onChange={(e) => setPopulation(e.target.value)} placeholder="for example 1200" />
          <span className="mt-2 flex items-center gap-2 font-normal text-ink-soft">
            <input type="checkbox" checked={unknown} onChange={(e) => setUnknown(e.target.checked)} />
            I cannot count my population (very large or unknown)
          </span>
        </label>
        <label className="block text-sm font-medium">
          Expected response rate, % (optional)
          <input className={field} inputMode="numeric" value={rate} onChange={(e) => setRate(e.target.value)} placeholder="for example 80" />
        </label>
        <label className="block text-sm font-medium">
          Confidence level
          <select className={field} value={confidence} onChange={(e) => setConfidence(Number(e.target.value))}>
            <option value={90}>90%</option><option value={95}>95% (usual)</option><option value={99}>99%</option>
          </select>
        </label>
        <label className="block text-sm font-medium">
          Margin of error
          <select className={field} value={margin} onChange={(e) => setMargin(Number(e.target.value))}>
            <option value={3}>3%</option><option value={5}>5% (usual)</option><option value={10}>10%</option>
          </select>
        </label>
      </div>

      {!valid && <p className="mt-5 text-sm text-red-700">Enter a population of 2 or more, or tick the box.</p>}
      {result && (
        <div className="mt-6">
          <p className="text-sm text-ink-soft">Recommended minimum: {result.recommended.name}</p>
          <p className="text-4xl font-bold text-brand">{result.recommended.n.toLocaleString("en-GB")} completed responses</p>
          {invite && <p className="mt-1 text-[15px]">At a {r}% response rate, invite about <strong>{invite.toLocaleString("en-GB")}</strong> people.</p>}
          <div className="mt-5 space-y-3">
            {result.methods.map((m) => (
              <div key={m.name} className="rounded-lg bg-paper p-3 text-sm">
                <p className="font-semibold">{m.name}: {m.n.toLocaleString("en-GB")}</p>
                <p className="mt-1 font-mono text-[13px]">{m.formula}</p>
                <p className="mt-1 font-mono text-[13px] text-ink-soft">{m.working}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-ink-soft">{confidence !== 95 ? "Yamane\u2019s formula is fixed at 95% confidence, so it is shown only at 95%. " : ""}These formulas assume simple random selection and a proportion of 0.5 (the safest choice when you have no estimate). Cluster or multi-stage samples need a larger figure, and interviews need a different approach (saturation).</p>
        </div>
      )}
    </div>
  );
}
