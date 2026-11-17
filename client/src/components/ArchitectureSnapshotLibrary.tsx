import React, { useState } from "react";
import { Copy, Loader2, LockKeyhole, Save, Share2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { OperationsView } from "@/lib/operationsArchitecture";
import type { ExportAudience } from "@shared/architectureExports";

export default function ArchitectureSnapshotLibrary({ view, selectedNodeId, audience }: {view: OperationsView; selectedNodeId: string; audience: ExportAudience}) {
  const [name, setName] = useState("");
  const [offset, setOffset] = useState(0);
  const [days, setDays] = useState<1 | 7 | 30>(7);
  const [newShare, setNewShare] = useState<{id: string;url: string} | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const utils = trpc.useUtils();
  const list = trpc.architectureSnapshots.list.useQuery({limit: 10, offset});
  const save = trpc.architectureSnapshots.save.useMutation();
  const share = trpc.architectureSnapshots.createShare.useMutation();
  const revoke = trpc.architectureSnapshots.revokeShare.useMutation();
  const remove = trpc.architectureSnapshots.delete.useMutation();
  const pending = save.isPending || share.isPending || revoke.isPending || remove.isPending;
  async function refresh() { await utils.architectureSnapshots.list.invalidate(); }
  async function saveCurrent() {
    try { await save.mutateAsync({name: name.trim(), view, selectedNodeId, audience}); setName(""); setOffset(0); await refresh(); toast.success("Private snapshot saved with its current scorecard."); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Snapshot could not be saved."); }
  }
  async function makeShare(id: string) {
    try { const result = await share.mutateAsync({id, days}); const url = new URL("/operations-architecture", window.location.origin); url.searchParams.set("share", result.token); setNewShare({id, url: url.toString()}); await refresh(); toast.success("Share link created. Anyone with this link can view the saved scorecard."); }
    catch(error) { toast.error(error instanceof Error ? error.message : "Unable to create share link."); }
  }
  async function revokeLink(id: string) {
    try { await revoke.mutateAsync({id}); if(newShare?.id === id) setNewShare(null); await refresh(); toast.success("Share link revoked."); }
    catch { toast.error("Could not revoke this link. Please retry."); }
  }
  async function deleteSnapshot(id: string) {
    try { await remove.mutateAsync({id}); setDeleteId(null); if(newShare?.id === id) setNewShare(null); await refresh(); toast.success("Snapshot deleted and its link invalidated."); }
    catch { toast.error("Unable to delete snapshot."); }
  }
  async function copy() { if (!newShare) return; try { await navigator.clipboard.writeText(newShare.url); toast.success("Share link copied."); } catch { toast.error("Clipboard unavailable. Select and copy the link below."); } }
  return <section aria-label="Architecture snapshot library" className="rounded-3xl border border-violet-300/20 bg-[#0b120e] p-5 sm:p-6">
    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-violet-200"><LockKeyhole size={14}/> Administrator snapshot library</div>
    <h2 className="mt-2 text-3xl font-black uppercase" style={{fontFamily:"Barlow Condensed, sans-serif"}}>Save the decision. Share the context.</h2>
    <p className="mt-2 text-sm leading-6 text-white/60">Named snapshots freeze the current KPI inputs, audience, lens, and selected node. Saves are private by default. The map uses the current architecture design; the stored scorecard stays frozen.</p>
    <div className="mt-4 flex flex-col gap-2 sm:flex-row"><Input aria-label="Snapshot name" maxLength={100} placeholder="e.g. November investor operating review" value={name} onChange={event => setName(event.target.value)} className="min-w-0 flex-1 bg-black/20" /><Button onClick={saveCurrent} disabled={pending || !name.trim()} className="bg-violet-200 text-black hover:bg-violet-100">{save.isPending ? <Loader2 className="animate-spin"/> : <Save/>} Save named snapshot</Button></div>
    <div className="mt-4 flex flex-wrap items-center gap-3"><label htmlFor="snapshot-expiry" className="text-xs text-white/60">New share links expire after</label><select id="snapshot-expiry" value={days} onChange={event => setDays(Number(event.target.value) as 1|7|30)} className="rounded-lg border border-white/20 bg-[#0b120e] p-2 text-sm">{[1,7,30].map(value => <option key={value} value={value}>{value} {value === 1 ? "day" : "days"}</option>)}</select></div>
    <p className="mt-2 text-xs leading-5 text-amber-200/90">Sharing grants read-only access to anyone with the link, including KPI values and owner titles. Creating a replacement link invalidates the previous one. Revoke access at any time. Downloaded files cannot be recalled.</p>
    {newShare && <div className="mt-4 rounded-xl border border-cyan-200/20 bg-cyan-200/5 p-3"><label className="text-xs text-cyan-200" htmlFor="snapshot-share-link">New share link (copy now)</label><div className="mt-2 flex gap-2"><Input id="snapshot-share-link" value={newShare.url} readOnly onFocus={event => event.target.select()} /><Button variant="outline" onClick={copy} aria-label="Copy snapshot share link"><Copy size={16}/></Button></div></div>}
    {list.isLoading ? <p role="status" className="mt-5 text-sm text-white/60">Loading saved snapshots…</p> : list.error ? <div className="mt-5 text-red-300">Snapshots could not be loaded. <Button variant="ghost" onClick={() => list.refetch()}>Retry</Button></div> : <>
      {!list.data?.length && <p className="mt-5 text-sm text-white/50">No snapshots on this page. Save an architecture review to begin.</p>}
      <div className="mt-5 grid gap-3">{list.data?.map(item => <article key={item.id} className="rounded-xl border border-white/10 bg-black/20 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-bold break-words">{item.name}</h3><p className="mt-1 text-xs text-white/50">{new Date(item.createdAt).toLocaleString()} · {item.audience} · {item.view}</p><p className="mt-1 text-xs text-white/60">{item.shared ? `Link active until ${new Date(item.shareExpiresAt!).toLocaleString()}` : "Private · no active share link"}</p></div><div className="flex flex-wrap gap-2"><Button variant="outline" asChild><a href={`/operations-architecture?snapshot=${encodeURIComponent(item.id)}`}>Open snapshot</a></Button><Button variant="outline" disabled={pending} onClick={() => makeShare(item.id)}><Share2 size={14}/>{item.shared ? "Replace link" : "Create share link"}</Button>{item.shared && <Button variant="outline" disabled={pending} onClick={() => revokeLink(item.id)}>Revoke</Button>}<Button variant="ghost" disabled={pending} aria-label={`Delete snapshot ${item.name}`} onClick={() => setDeleteId(item.id)}><Trash2 size={15}/></Button></div></div>{deleteId === item.id && <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3"><p className="text-xs text-red-200">Permanently delete this snapshot and revoke its link?</p><Button variant="destructive" disabled={pending} onClick={() => deleteSnapshot(item.id)}>Confirm delete</Button><Button variant="ghost" onClick={() => setDeleteId(null)}>Cancel</Button></div>}</article>)}</div>
      <div className="mt-4 flex gap-2"><Button variant="outline" disabled={offset === 0 || pending} onClick={() => setOffset(Math.max(0,offset-10))}>Previous</Button><Button variant="outline" disabled={!list.data || list.data.length < 10 || pending} onClick={() => setOffset(offset+10)}>Next</Button></div>
    </>}
  </section>;
}
