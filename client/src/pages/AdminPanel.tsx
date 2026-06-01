/**
 * AdminPanel.tsx
 * Admin-only dashboard for managing promo codes, bypass codes, and subscription metrics.
 * Route: /admin
 * Requires: role === "admin"
 */

import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  Shield,
  Key,
  Plus,
  Trash2,
  Ban,
  Copy,
  TrendingUp,
  Users,
  DollarSign,
  Activity,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Lock,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

type PlanFilter = "all" | "active" | "expired" | "exhausted" | "bypass";

// ─── Component ───────────────────────────────────────────────────────────────

export default function AdminPanel() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();
  // Create code form state
  const [newCode, setNewCode] = useState("");
  const [newPlan, setNewPlan] = useState<"free" | "pro" | "elite">("pro");
  const [maxUses, setMaxUses] = useState("");
  const [expiresInDays, setExpiresInDays] = useState("");
  const [durationDays, setDurationDays] = useState("");
  const [isAdminBypass, setIsAdminBypass] = useState(false);
  const [description, setDescription] = useState("");
  const [codeFilter, setCodeFilter] = useState<PlanFilter>("all");
  const [showCreateForm, setShowCreateForm] = useState(false);

  // tRPC hooks
  const statsQuery = trpc.promoCode.getStats.useQuery(undefined, { enabled: user?.role === "admin" });
  const codesQuery = trpc.promoCode.listCodes.useQuery(
    { filter: codeFilter, limit: 100 },
    { enabled: user?.role === "admin" }
  );
  const createMutation = trpc.promoCode.createCode.useMutation({
    onSuccess: (data) => {
      toast.success(`Code Created: ${data.code}`);
      codesQuery.refetch();
      statsQuery.refetch();
      setNewCode("");
      setDescription("");
      setMaxUses("");
      setExpiresInDays("");
      setDurationDays("");
      setShowCreateForm(false);
    },
    onError: (err) => toast.error(err.message),
  });
  const revokeMutation = trpc.promoCode.revokeCode.useMutation({
    onSuccess: () => { codesQuery.refetch(); toast.success("Code Revoked"); },
    onError: (err) => toast.error(err.message),
  });
  const deleteMutation = trpc.promoCode.deleteCode.useMutation({
    onSuccess: () => { codesQuery.refetch(); statsQuery.refetch(); toast.success("Code Deleted"); },
    onError: (err) => toast.error(err.message),
  });

  // Auth guard
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0e1a] flex items-center justify-center">
        <RefreshCw className="w-8 h-8 text-lime-400 animate-spin" />
      </div>
    );
  }
  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-[#0a0e1a] flex flex-col items-center justify-center gap-4">
        <Lock className="w-16 h-16 text-red-400" />
        <h1 className="text-2xl font-bold text-white">Admin Access Required</h1>
        <p className="text-gray-400">You don't have permission to view this page.</p>
        <Button onClick={() => navigate("/")} variant="outline" className="border-lime-400 text-lime-400">
          Go Home
        </Button>
      </div>
    );
  }

  const stats = statsQuery.data;
  const codes = codesQuery.data ?? [];

  function handleCreate() {
    createMutation.mutate({
      code: newCode.trim() || undefined,
      plan: newPlan,
      maxUses: maxUses ? parseInt(maxUses) : undefined,
      expiresInDays: expiresInDays ? parseInt(expiresInDays) : undefined,
      durationDays: durationDays ? parseInt(durationDays) : undefined,
      isAdminBypass,
      description: description || undefined,
    });
  }

  function copyCode(code: string) {
    navigator.clipboard.writeText(code);
      toast.success(`"${code}" copied to clipboard`);
  }

  const planBadgeColor: Record<string, string> = {
    free: "bg-gray-700 text-gray-300",
    pro: "bg-blue-900 text-blue-300",
    elite: "bg-purple-900 text-purple-300",
  };

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-white">
      {/* Header */}
      <div className="border-b border-white/10 bg-[#0d1220] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-7 h-7 text-lime-400" />
            <div>
              <h1 className="text-xl font-bold text-white">Admin Panel</h1>
              <p className="text-xs text-gray-400">Promo Codes & Subscription Management</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="border-white/20 text-gray-300 hover:text-white"
            onClick={() => navigate("/")}
          >
            ← Back to App
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="bg-[#0d1220] border-white/10">
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center gap-3">
                  <Users className="w-8 h-8 text-blue-400" />
                  <div>
                    <p className="text-2xl font-bold text-white">{stats.totalUsers}</p>
                    <p className="text-xs text-gray-400">Total Users</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-[#0d1220] border-white/10">
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center gap-3">
                  <DollarSign className="w-8 h-8 text-lime-400" />
                  <div>
                    <p className="text-2xl font-bold text-white">{stats.mrrFormatted}</p>
                    <p className="text-xs text-gray-400">Est. MRR</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-[#0d1220] border-white/10">
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center gap-3">
                  <Activity className="w-8 h-8 text-orange-400" />
                  <div>
                    <p className="text-2xl font-bold text-white">{stats.trialCount}</p>
                    <p className="text-xs text-gray-400">On Trial</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-[#0d1220] border-white/10">
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center gap-3">
                  <TrendingUp className="w-8 h-8 text-green-400" />
                  <div>
                    <p className="text-2xl font-bold text-white">{stats.activePayingCount}</p>
                    <p className="text-xs text-gray-400">Active Paying</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Plan Distribution */}
        {stats && (
          <Card className="bg-[#0d1220] border-white/10">
            <CardHeader className="pb-3">
              <CardTitle className="text-white text-base">Plan Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                {(["free", "pro", "elite"] as const).map((plan) => (
                  <div key={plan} className="text-center p-3 rounded-lg bg-white/5">
                    <p className="text-2xl font-bold text-white">{stats.planCounts[plan] ?? 0}</p>
                    <p className="text-xs text-gray-400 capitalize mt-1">{plan === "pro" ? "Coach Pro" : plan}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                <div className="flex justify-between p-2 rounded bg-white/5">
                  <span className="text-gray-400">Active Codes</span>
                  <span className="text-white font-medium">{stats.activeCodes}</span>
                </div>
                <div className="flex justify-between p-2 rounded bg-white/5">
                  <span className="text-gray-400">Total Redemptions</span>
                  <span className="text-white font-medium">{stats.totalRedemptions}</span>
                </div>
                <div className="flex justify-between p-2 rounded bg-white/5">
                  <span className="text-gray-400">Bypass Redemptions</span>
                  <span className="text-white font-medium">{stats.bypassRedemptions}</span>
                </div>
                <div className="flex justify-between p-2 rounded bg-white/5">
                  <span className="text-gray-400">Trialing Users</span>
                  <span className="text-white font-medium">{stats.trialCount}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Promo Code Manager */}
        <Card className="bg-[#0d1220] border-white/10">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-white flex items-center gap-2">
                  <Key className="w-5 h-5 text-lime-400" />
                  Promo & Bypass Codes
                </CardTitle>
                <CardDescription className="text-gray-400 mt-1">
                  Create codes to grant plan access without Stripe payment
                </CardDescription>
              </div>
              <Button
                size="sm"
                className="bg-lime-500 hover:bg-lime-400 text-black font-semibold"
                onClick={() => setShowCreateForm(!showCreateForm)}
              >
                <Plus className="w-4 h-4 mr-1" />
                {showCreateForm ? "Cancel" : "New Code"}
                {showCreateForm ? <ChevronUp className="w-3 h-3 ml-1" /> : <ChevronDown className="w-3 h-3 ml-1" />}
              </Button>
            </div>
          </CardHeader>

          {/* Create Form */}
          {showCreateForm && (
            <CardContent className="border-t border-white/10 pt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Code (leave blank to auto-generate)</label>
                  <Input
                    placeholder="e.g. COACH2026 or ADMIN-BYPASS"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                    className="bg-white/5 border-white/20 text-white placeholder:text-gray-500 font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Plan Granted</label>
                  <Select value={newPlan} onValueChange={(v) => setNewPlan(v as typeof newPlan)}>
                    <SelectTrigger className="bg-white/5 border-white/20 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1a2035] border-white/20">
                      <SelectItem value="free">Free</SelectItem>
                      <SelectItem value="pro">Coach Pro ($29/mo)</SelectItem>
                      <SelectItem value="elite">Elite ($79/mo)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Max Uses (blank = unlimited)</label>
                  <Input
                    type="number"
                    placeholder="e.g. 100"
                    value={maxUses}
                    onChange={(e) => setMaxUses(e.target.value)}
                    className="bg-white/5 border-white/20 text-white placeholder:text-gray-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Expires In (days, blank = never)</label>
                  <Input
                    type="number"
                    placeholder="e.g. 30"
                    value={expiresInDays}
                    onChange={(e) => setExpiresInDays(e.target.value)}
                    className="bg-white/5 border-white/20 text-white placeholder:text-gray-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Access Duration (days, blank = permanent)</label>
                  <Input
                    type="number"
                    placeholder="e.g. 365"
                    value={durationDays}
                    onChange={(e) => setDurationDays(e.target.value)}
                    className="bg-white/5 border-white/20 text-white placeholder:text-gray-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Description (internal note)</label>
                  <Input
                    placeholder="e.g. For NFL combine coaches"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="bg-white/5 border-white/20 text-white placeholder:text-gray-500"
                  />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isAdminBypass}
                    onChange={(e) => setIsAdminBypass(e.target.checked)}
                    className="w-4 h-4 accent-lime-400"
                  />
                  <span className="text-sm text-gray-300">
                    Admin Bypass Code{" "}
                    <span className="text-xs text-gray-500">(skips Stripe, grants direct access)</span>
                  </span>
                </label>
                <Button
                  onClick={handleCreate}
                  disabled={createMutation.isPending}
                  className="ml-auto bg-lime-500 hover:bg-lime-400 text-black font-semibold"
                >
                  {createMutation.isPending ? (
                    <RefreshCw className="w-4 h-4 animate-spin mr-1" />
                  ) : (
                    <Plus className="w-4 h-4 mr-1" />
                  )}
                  Create Code
                </Button>
              </div>
            </CardContent>
          )}

          {/* Filter Tabs */}
          <CardContent className="border-t border-white/10 pt-4">
            <div className="flex gap-2 flex-wrap mb-4">
              {(["all", "active", "expired", "exhausted", "bypass"] as PlanFilter[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setCodeFilter(f)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all capitalize ${
                    codeFilter === f
                      ? "bg-lime-500 text-black"
                      : "bg-white/10 text-gray-400 hover:bg-white/20"
                  }`}
                >
                  {f}
                </button>
              ))}
              <button
                onClick={() => codesQuery.refetch()}
                className="ml-auto p-1.5 rounded-full bg-white/10 text-gray-400 hover:text-white hover:bg-white/20 transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Code Table */}
            {codesQuery.isLoading ? (
              <div className="flex justify-center py-8">
                <RefreshCw className="w-6 h-6 text-lime-400 animate-spin" />
              </div>
            ) : codes.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Key className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>No codes found. Create your first code above.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {codes.map((code) => (
                  <div
                    key={code.id}
                    className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                      code.isActive !== "yes" || code.isExpired || code.isExhausted
                        ? "bg-white/3 border-white/5 opacity-60"
                        : "bg-white/5 border-white/10 hover:border-white/20"
                    }`}
                  >
                    {/* Code + badges */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          onClick={() => copyCode(code.code)}
                          className="font-mono text-sm font-bold text-lime-300 hover:text-lime-200 flex items-center gap-1"
                          title="Click to copy"
                        >
                          {code.code}
                          <Copy className="w-3 h-3 opacity-50" />
                        </button>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${planBadgeColor[code.plan]}`}>
                          {code.plan === "pro" ? "Coach Pro" : code.plan.toUpperCase()}
                        </span>
                        {code.isAdminBypass === "yes" && (
                          <span className="px-2 py-0.5 rounded text-xs font-medium bg-red-900 text-red-300">
                            BYPASS
                          </span>
                        )}
                        {code.isActive !== "yes" && (
                          <span className="px-2 py-0.5 rounded text-xs font-medium bg-gray-800 text-gray-400">
                            REVOKED
                          </span>
                        )}
                        {code.isExpired && (
                          <span className="px-2 py-0.5 rounded text-xs font-medium bg-yellow-900 text-yellow-300">
                            EXPIRED
                          </span>
                        )}
                        {code.isExhausted && (
                          <span className="px-2 py-0.5 rounded text-xs font-medium bg-orange-900 text-orange-300">
                            EXHAUSTED
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                        <span>Used: {code.usedCount}{code.maxUses ? `/${code.maxUses}` : ""}</span>
                        {code.durationDays && <span>Duration: {code.durationDays}d</span>}
                        {code.expiresAt && (
                          <span>
                            Expires: {new Date(code.expiresAt).toLocaleDateString()}
                          </span>
                        )}
                        {code.description && <span className="truncate max-w-48">{code.description}</span>}
                      </div>
                    </div>

                    {/* Usage bar */}
                    {code.usagePercent !== null && (
                      <div className="hidden md:block w-24">
                        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-lime-500 rounded-full transition-all"
                            style={{ width: `${Math.min(code.usagePercent, 100)}%` }}
                          />
                        </div>
                        <p className="text-xs text-gray-500 text-right mt-0.5">{code.usagePercent}%</p>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-1">
                      {code.isActive === "yes" && !code.isExpired && !code.isExhausted && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 w-7 p-0 text-yellow-400 hover:text-yellow-300 hover:bg-yellow-400/10"
                          onClick={() => revokeMutation.mutate({ id: code.id })}
                          title="Revoke code"
                        >
                          <Ban className="w-3.5 h-3.5" />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0 text-red-400 hover:text-red-300 hover:bg-red-400/10"
                        onClick={() => {
                          if (confirm(`Delete code "${code.code}" permanently?`)) {
                            deleteMutation.mutate({ id: code.id });
                          }
                        }}
                        title="Delete code"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
