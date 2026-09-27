import { useState } from "react";
import { Check, Copy, Loader2, Mail, Sparkles } from "lucide-react";
import { toast } from "sonner";
import type { InvestorEmailUpdate } from "@shared/platformBlueprint";
import { trpc } from "@/lib/trpc";

type InvestorUpdateGeneratorProps = {
  isAdmin: boolean;
};

export default function InvestorUpdateGenerator({ isAdmin }: InvestorUpdateGeneratorProps) {
  const [tone, setTone] = useState<"concise" | "momentum" | "formal">("concise");
  const [update, setUpdate] = useState<InvestorEmailUpdate | null>(null);
  const [copied, setCopied] = useState(false);
  const generate = trpc.platformBlueprint.generateInvestorUpdate.useMutation({
    onSuccess: (result) => setUpdate(result),
    onError: (error) => {
      console.error("[Investor update]", error);
      toast.error("Investor update could not be generated.");
    },
  });

  const copyUpdate = async () => {
    if (!update) return;
    try {
      await navigator.clipboard.writeText(`Subject: ${update.subject}\n\n${update.emailText}`);
      setCopied(true);
      toast.success("Investor update copied to clipboard.");
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Copy was not available in this browser.");
    }
  };

  if (!isAdmin) return null;

  return (
    <div className="mt-5 rounded-2xl border border-cyan-300/[0.18] bg-cyan-300/[0.035] p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div className="flex items-start gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-300/25 bg-cyan-300/[0.08] text-cyan-100"><Mail size={16} /></span><div><p className="text-[9px] font-black uppercase tracking-[0.13em] text-cyan-100">AI investor update</p><p className="mt-1 text-[11px] leading-5 text-white/52">Generates an email-ready update from the current KPI scorecard and recorded trends. It labels planning baseline data and does not invent financial figures.</p></div></div><div className="flex items-center gap-2"><select value={tone} onChange={(event) => setTone(event.target.value as typeof tone)} className="h-9 rounded-lg border border-white/[0.12] bg-black/30 px-2 text-[10px] font-black uppercase tracking-[0.07em] text-white outline-none"><option value="concise">Concise</option><option value="momentum">Momentum</option><option value="formal">Formal</option></select><button onClick={() => generate.mutate({ tone })} disabled={generate.isPending} className="flex h-9 items-center gap-2 rounded-lg bg-cyan-200 px-3 text-[9px] font-black uppercase tracking-[0.09em] text-[#07100e] transition hover:bg-cyan-100 disabled:cursor-wait disabled:opacity-55">{generate.isPending ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />} Generate</button></div></div>
      {update && <div className="mt-4 rounded-xl border border-white/[0.10] bg-black/25 p-3"><div className="flex items-start justify-between gap-3"><div><p className="text-[8px] font-black uppercase tracking-[0.12em] text-white/38">Email subject</p><p className="mt-1 text-sm font-bold text-white">{update.subject}</p><p className="mt-1 text-[10px] text-white/46">{update.previewText}</p></div><button onClick={copyUpdate} className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-white/[0.14] px-2 text-[9px] font-black uppercase tracking-[0.08em] text-white/62 transition hover:border-white/32 hover:text-white">{copied ? <Check size={12} className="text-[#aaff00]" /> : <Copy size={12} />} {copied ? "Copied" : "Copy"}</button></div><pre className="mt-3 whitespace-pre-wrap border-t border-white/[0.10] pt-3 text-[11px] leading-5 text-white/64" style={{ fontFamily: "inherit" }}>{update.emailText}</pre><p className="mt-2 text-[8px] font-black uppercase tracking-[0.1em] text-white/31">{update.generatedWith === "ai" ? "AI-generated from current scorecard" : "Scorecard fallback — AI response unavailable"}</p></div>}
    </div>
  );
}
