// ============================================================
// VideoAnalysis — AI-Powered Video Movement Analysis
// Design: Dark sports analytics dashboard
// Features:
//   • Paste YouTube/Vimeo/direct video link
//   • Upload video file (mp4/webm/mov)
//   • AI biomechanical analysis with drill detection
//   • Movement score, coaching cues, metrics radar
//   • Analysis history for authenticated users
// ============================================================

import { useState, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import {
  Video, Link2, Upload, Play, RotateCcw, ChevronDown, ChevronUp,
  Zap, Target, TrendingUp, AlertTriangle, CheckCircle2, Clock,
  Trash2, ExternalLink, Download, Share2, Dumbbell, Activity,
  Brain, Shield, Star, ArrowRight, Loader2, X, FileVideo,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar,
  ResponsiveContainer, Tooltip,
} from "recharts";

// ─── Types ────────────────────────────────────────────────────────────────────

interface BiomechanicalMetrics {
  acceleration: number;
  deceleration: number;
  cutAngle: number;
  footwork: number;
  posture: number;
  armDrive: number;
}

interface CoachingCue {
  cue: string;
  priority: "high" | "medium" | "low";
  phase: string;
}

interface DrillRecommendation {
  drillName: string;
  reason: string;
  targetWeakness: string;
}

interface AnalysisResult {
  drillPattern: string;
  sport: string;
  movementScore: number;
  movementPhases: string[];
  strengths: string[];
  coachingCues: CoachingCue[];
  biomechanicalMetrics: BiomechanicalMetrics;
  injuryRiskFactors: string[];
  sportSpecificFeedback: string;
  drillRecommendations: DrillRecommendation[];
  summary: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const SPORTS = [
  "Football", "Basketball", "Soccer", "Baseball", "Track & Field",
  "Tennis", "Hockey", "Lacrosse", "Rugby", "Volleyball",
];

function getScoreColor(score: number): string {
  if (score >= 80) return "text-emerald-400";
  if (score >= 60) return "text-lime-400";
  if (score >= 40) return "text-yellow-400";
  return "text-red-400";
}

function getScoreBg(score: number): string {
  if (score >= 80) return "bg-emerald-500/20 border-emerald-500/40";
  if (score >= 60) return "bg-lime-500/20 border-lime-500/40";
  if (score >= 40) return "bg-yellow-500/20 border-yellow-500/40";
  return "bg-red-500/20 border-red-500/40";
}

function getScoreLabel(score: number): string {
  if (score >= 90) return "Elite";
  if (score >= 80) return "Advanced";
  if (score >= 70) return "Proficient";
  if (score >= 60) return "Developing";
  if (score >= 40) return "Beginner";
  return "Needs Work";
}

function getPriorityColor(p: string): string {
  if (p === "high") return "bg-red-500/20 text-red-400 border-red-500/30";
  if (p === "medium") return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
  return "bg-blue-500/20 text-blue-400 border-blue-500/30";
}

function extractYouTubeId(url: string): string | null {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

function isYouTube(url: string): boolean {
  return /youtube\.com|youtu\.be/.test(url);
}

function isVimeo(url: string): boolean {
  return /vimeo\.com/.test(url);
}

function extractVimeoId(url: string): string | null {
  const m = url.match(/vimeo\.com\/(\d+)/);
  return m ? m[1] : null;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function VideoPreview({ url }: { url: string }) {
  if (isYouTube(url)) {
    const id = extractYouTubeId(url);
    if (id) {
      return (
        <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black">
          <iframe
            src={`https://www.youtube.com/embed/${id}?rel=0&modestbranding=1`}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title="Video Preview"
          />
        </div>
      );
    }
  }
  if (isVimeo(url)) {
    const id = extractVimeoId(url);
    if (id) {
      return (
        <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black">
          <iframe
            src={`https://player.vimeo.com/video/${id}?color=84cc16&title=0&byline=0`}
            className="w-full h-full"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            title="Video Preview"
          />
        </div>
      );
    }
  }
  // Direct video URL
  return (
    <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black">
      <video
        src={url}
        controls
        className="w-full h-full object-contain"
      />
    </div>
  );
}

function MetricsRadar({ metrics }: { metrics: BiomechanicalMetrics }) {
  const data = [
    { subject: "Acceleration", value: metrics.acceleration * 10 },
    { subject: "Deceleration", value: metrics.deceleration * 10 },
    { subject: "Cut Angle", value: metrics.cutAngle * 10 },
    { subject: "Footwork", value: metrics.footwork * 10 },
    { subject: "Posture", value: metrics.posture * 10 },
    { subject: "Arm Drive", value: metrics.armDrive * 10 },
  ];

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data}>
          <PolarGrid stroke="#374151" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: "#9ca3af", fontSize: 11 }} />
          <Radar
            name="Score"
            dataKey="value"
            stroke="#84cc16"
            fill="#84cc16"
            fillOpacity={0.25}
            strokeWidth={2}
          />
          <Tooltip
            contentStyle={{ background: "#1f2937", border: "1px solid #374151", borderRadius: 8 }}
            formatter={(v: number) => [`${v}%`, "Score"]}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

function MetricBar({ label, value }: { label: string; value: number }) {
  const pct = value * 10;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="text-gray-400">{label}</span>
        <span className={getScoreColor(pct)}>{value}/10</span>
      </div>
      <Progress value={pct} className="h-2" />
    </div>
  );
}

function AnalysisResultPanel({ result, videoUrl }: { result: AnalysisResult; videoUrl: string }) {
  const [showRecommendations, setShowRecommendations] = useState(true);
  const [showRisk, setShowRisk] = useState(true);

  return (
    <div className="space-y-6">
      {/* Score header */}
      <div className={`rounded-2xl border p-6 ${getScoreBg(result.movementScore)}`}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="text-sm text-gray-400 mb-1">Movement Quality Score</div>
            <div className={`text-6xl font-black ${getScoreColor(result.movementScore)}`}>
              {result.movementScore}
              <span className="text-2xl text-gray-500">/100</span>
            </div>
            <div className={`text-lg font-semibold mt-1 ${getScoreColor(result.movementScore)}`}>
              {getScoreLabel(result.movementScore)}
            </div>
          </div>
          <div className="space-y-2 text-right">
            {result.drillPattern && (
              <div>
                <div className="text-xs text-gray-500 uppercase tracking-wide">Drill Detected</div>
                <div className="text-white font-semibold">{result.drillPattern}</div>
              </div>
            )}
            {result.sport && (
              <div>
                <div className="text-xs text-gray-500 uppercase tracking-wide">Sport</div>
                <div className="text-lime-400 font-semibold">{result.sport}</div>
              </div>
            )}
          </div>
        </div>
        {result.summary && (
          <p className="mt-4 text-gray-300 text-sm leading-relaxed border-t border-white/10 pt-4">
            {result.summary}
          </p>
        )}
      </div>

      {/* Movement phases */}
      {result.movementPhases?.length > 0 && (
        <div className="bg-gray-900/60 rounded-xl border border-gray-800 p-4">
          <div className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-400" />
            Movement Phases Detected
          </div>
          <div className="flex flex-wrap gap-2">
            {result.movementPhases.map((phase, i) => (
              <Badge key={i} variant="outline" className="border-blue-500/40 text-blue-300 bg-blue-500/10">
                {phase}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Biomechanical metrics */}
      {result.biomechanicalMetrics && (
        <div className="bg-gray-900/60 rounded-xl border border-gray-800 p-4">
          <div className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
            <Brain className="w-4 h-4 text-purple-400" />
            Biomechanical Metrics
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <MetricBar label="Acceleration" value={result.biomechanicalMetrics.acceleration} />
              <MetricBar label="Deceleration" value={result.biomechanicalMetrics.deceleration} />
              <MetricBar label="Cut Angle Efficiency" value={result.biomechanicalMetrics.cutAngle} />
              <MetricBar label="Footwork Precision" value={result.biomechanicalMetrics.footwork} />
              <MetricBar label="Body Posture/Lean" value={result.biomechanicalMetrics.posture} />
              <MetricBar label="Arm Drive" value={result.biomechanicalMetrics.armDrive} />
            </div>
            <MetricsRadar metrics={result.biomechanicalMetrics} />
          </div>
        </div>
      )}

      {/* Strengths */}
      {result.strengths?.length > 0 && (
        <div className="bg-gray-900/60 rounded-xl border border-gray-800 p-4">
          <div className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
            <Star className="w-4 h-4 text-yellow-400" />
            Strengths Observed
          </div>
          <ul className="space-y-2">
            {result.strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Coaching cues */}
      {result.coachingCues?.length > 0 && (
        <div className="bg-gray-900/60 rounded-xl border border-gray-800 p-4">
          <div className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
            <Target className="w-4 h-4 text-orange-400" />
            Coaching Cues
          </div>
          <div className="space-y-3">
            {result.coachingCues.map((cue, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-gray-800/50">
                <Badge className={`text-xs shrink-0 mt-0.5 border ${getPriorityColor(cue.priority)}`}>
                  {cue.priority}
                </Badge>
                <div>
                  <div className="text-sm text-white">{cue.cue}</div>
                  {cue.phase && (
                    <div className="text-xs text-gray-500 mt-0.5">Phase: {cue.phase}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sport-specific feedback */}
      {result.sportSpecificFeedback && (
        <div className="bg-gray-900/60 rounded-xl border border-gray-800 p-4">
          <div className="text-sm font-semibold text-gray-300 mb-2 flex items-center gap-2">
            <Dumbbell className="w-4 h-4 text-lime-400" />
            Sport-Specific Feedback
          </div>
          <p className="text-sm text-gray-300 leading-relaxed">{result.sportSpecificFeedback}</p>
        </div>
      )}

      {/* Injury risk factors */}
      {result.injuryRiskFactors?.length > 0 && (
        <div
          className="bg-gray-900/60 rounded-xl border border-gray-800 overflow-hidden cursor-pointer"
          onClick={() => setShowRisk(v => !v)}
        >
          <div className="flex items-center justify-between p-4">
            <div className="text-sm font-semibold text-red-400 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Injury Risk Factors ({result.injuryRiskFactors.length})
            </div>
            {showRisk ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
          </div>
          {showRisk && (
            <div className="px-4 pb-4 space-y-2 border-t border-gray-800 pt-3">
              {result.injuryRiskFactors.map((r, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-red-300">
                  <AlertTriangle className="w-3.5 h-3.5 text-red-400 mt-0.5 shrink-0" />
                  {r}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Drill recommendations */}
      {result.drillRecommendations?.length > 0 && (
        <div
          className="bg-gray-900/60 rounded-xl border border-gray-800 overflow-hidden cursor-pointer"
          onClick={() => setShowRecommendations(v => !v)}
        >
          <div className="flex items-center justify-between p-4">
            <div className="text-sm font-semibold text-lime-400 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Recommended Drills to Improve
            </div>
            {showRecommendations ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
          </div>
          {showRecommendations && (
            <div className="px-4 pb-4 space-y-3 border-t border-gray-800 pt-3">
              {result.drillRecommendations.map((d, i) => (
                <div key={i} className="p-3 rounded-lg bg-gray-800/50 space-y-1">
                  <div className="flex items-center gap-2">
                    <ArrowRight className="w-3.5 h-3.5 text-lime-400 shrink-0" />
                    <span className="text-sm font-semibold text-white">{d.drillName}</span>
                  </div>
                  <div className="text-xs text-gray-400 pl-5">{d.reason}</div>
                  {d.targetWeakness && (
                    <Badge variant="outline" className="ml-5 text-xs border-lime-500/30 text-lime-400">
                      Targets: {d.targetWeakness}
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function VideoAnalysis() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  // Input state
  const [inputMode, setInputMode] = useState<"link" | "upload">("link");
  const [videoUrl, setVideoUrl] = useState("");
  const [selectedSport, setSelectedSport] = useState("");
  const [analysisTitle, setAnalysisTitle] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreviewUrl, setUploadPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Analysis state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [analyzedVideoUrl, setAnalyzedVideoUrl] = useState<string | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // Mutations
  const analyzeLinkMutation = trpc.videoAnalysis.analyzeLink.useMutation();
  const analyzeUploadMutation = trpc.videoAnalysis.analyzeUpload.useMutation();
  const deleteAnalysisMutation = trpc.videoAnalysis.deleteAnalysis.useMutation();
  const utils = trpc.useUtils();

  // History query (only for authenticated users)
  const { data: history, isLoading: historyLoading } = trpc.videoAnalysis.getHistory.useQuery(
    { limit: 10 },
    { enabled: isAuthenticated }
  );

  // Handle file selection
  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type
    if (!file.type.startsWith("video/")) {
      toast.error("Please select a video file (mp4, webm, mov)");
      return;
    }

    // Validate size (500MB max)
    if (file.size > 500 * 1024 * 1024) {
      toast.error("Video file must be under 500MB");
      return;
    }

    setUploadFile(file);
    const url = URL.createObjectURL(file);
    setUploadPreviewUrl(url);
    setAnalysisTitle(file.name.replace(/\.[^.]+$/, ""));
  }, []);

  // Handle drag and drop
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const fakeEvent = { target: { files: [file] } } as unknown as React.ChangeEvent<HTMLInputElement>;
      handleFileSelect(fakeEvent);
    }
  }, [handleFileSelect]);

  // Analyze video link
  const handleAnalyzeLink = async () => {
    if (!videoUrl.trim()) {
      toast.error("Please paste a video URL first");
      return;
    }

    setIsAnalyzing(true);
    setAnalysisResult(null);
    setAnalysisError(null);

    try {
      const result = await analyzeLinkMutation.mutateAsync({
        videoUrl: videoUrl.trim(),
        title: analysisTitle || undefined,
        sport: selectedSport || undefined,
      });

      if (result.analysis) {
        setAnalysisResult(result.analysis as unknown as AnalysisResult);
        setAnalyzedVideoUrl(videoUrl.trim());
        toast.success("Analysis complete!");
        if (isAuthenticated) utils.videoAnalysis.getHistory.invalidate();
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Analysis failed";
      setAnalysisError(msg);
      toast.error(msg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Analyze uploaded video
  const handleAnalyzeUpload = async () => {
    if (!uploadFile || !uploadPreviewUrl) {
      toast.error("Please select a video file first");
      return;
    }

    if (!isAuthenticated) {
      toast.error("Please log in to analyze uploaded videos");
      return;
    }

    setIsAnalyzing(true);
    setAnalysisResult(null);
    setAnalysisError(null);

    try {
      // Upload to S3 via server storage
      const formData = new FormData();
      formData.append("file", uploadFile);

      const uploadRes = await fetch("/api/upload-video", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!uploadRes.ok) {
        // Fallback: use object URL for analysis (works for local files)
        // In production this would use S3; for now we analyze via URL
        throw new Error("Upload endpoint not available — use a video link instead");
      }

      const { s3Key, s3Url } = await uploadRes.json();

      const result = await analyzeUploadMutation.mutateAsync({
        s3Key,
        s3Url,
        fileName: uploadFile.name,
        title: analysisTitle || uploadFile.name,
        sport: selectedSport || undefined,
      });

      if (result.analysis) {
        setAnalysisResult(result.analysis as unknown as AnalysisResult);
        setAnalyzedVideoUrl(uploadPreviewUrl);
        toast.success("Analysis complete!");
        if (isAuthenticated) utils.videoAnalysis.getHistory.invalidate();
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload analysis failed";
      setAnalysisError(msg);
      toast.error(msg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteAnalysisMutation.mutateAsync({ id });
      utils.videoAnalysis.getHistory.invalidate();
      toast.success("Analysis deleted");
    } catch {
      toast.error("Failed to delete analysis");
    }
  };

  const resetAnalysis = () => {
    setAnalysisResult(null);
    setAnalyzedVideoUrl(null);
    setAnalysisError(null);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/")}
              className="text-gray-400 hover:text-white transition-colors text-sm"
            >
              ← Back
            </button>
            <div className="w-px h-5 bg-gray-700" />
            <div className="flex items-center gap-2">
              <Video className="w-5 h-5 text-orange-400" />
              <h1 className="text-lg font-bold text-white">Video Movement Analysis</h1>
            </div>
            <Badge className="bg-orange-500/20 text-orange-300 border-orange-500/30 text-xs">
              AI-Powered
            </Badge>
          </div>
          {isAuthenticated && (
            <div className="text-sm text-gray-400">
              Logged in as <span className="text-white">{user?.name}</span>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left column: Input + Video Preview */}
          <div className="space-y-6">
            {/* Input card */}
            <div className="bg-gray-900/60 rounded-2xl border border-gray-800 overflow-hidden">
              <div className="p-5 border-b border-gray-800">
                <h2 className="text-base font-semibold text-white mb-1">Analyze Athletic Movement</h2>
                <p className="text-sm text-gray-400">
                  Paste a video link or upload a file. AI will detect drill patterns, score movement quality, and provide coaching cues.
                </p>
              </div>

              {/* Mode tabs */}
              <div className="flex border-b border-gray-800">
                <button
                  onClick={() => setInputMode("link")}
                  className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                    inputMode === "link"
                      ? "text-orange-400 border-b-2 border-orange-400 bg-orange-500/5"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  <Link2 className="w-4 h-4" />
                  Paste Link
                </button>
                <button
                  onClick={() => setInputMode("upload")}
                  className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                    inputMode === "upload"
                      ? "text-orange-400 border-b-2 border-orange-400 bg-orange-500/5"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  <Upload className="w-4 h-4" />
                  Upload File
                </button>
              </div>

              <div className="p-5 space-y-4">
                {inputMode === "link" ? (
                  <>
                    <div>
                      <label className="text-xs text-gray-400 uppercase tracking-wide mb-1.5 block">
                        Video URL
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="url"
                          value={videoUrl}
                          onChange={e => setVideoUrl(e.target.value)}
                          placeholder="https://youtube.com/watch?v=... or direct .mp4 URL"
                          className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
                          onKeyDown={e => e.key === "Enter" && handleAnalyzeLink()}
                        />
                        {videoUrl && (
                          <button
                            onClick={() => setVideoUrl("")}
                            className="p-2.5 text-gray-500 hover:text-white bg-gray-800 border border-gray-700 rounded-lg"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <div className="flex gap-2 mt-2">
                        {["YouTube", "Vimeo", "Direct URL"].map(p => (
                          <span key={p} className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded">
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <div
                    onDrop={handleDrop}
                    onDragOver={e => e.preventDefault()}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                      uploadFile
                        ? "border-orange-500/50 bg-orange-500/5"
                        : "border-gray-700 hover:border-gray-600 hover:bg-gray-800/30"
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={handleFileSelect}
                    />
                    {uploadFile ? (
                      <div className="space-y-2">
                        <FileVideo className="w-8 h-8 text-orange-400 mx-auto" />
                        <div className="text-sm font-medium text-white">{uploadFile.name}</div>
                        <div className="text-xs text-gray-400">
                          {(uploadFile.size / (1024 * 1024)).toFixed(1)} MB
                        </div>
                        <button
                          onClick={e => { e.stopPropagation(); setUploadFile(null); setUploadPreviewUrl(null); }}
                          className="text-xs text-red-400 hover:text-red-300"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Upload className="w-8 h-8 text-gray-500 mx-auto" />
                        <div className="text-sm text-gray-400">
                          Drag & drop or <span className="text-orange-400">browse</span>
                        </div>
                        <div className="text-xs text-gray-500">MP4, WebM, MOV — up to 500MB</div>
                      </div>
                    )}
                  </div>
                )}

                {/* Optional fields */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-gray-400 uppercase tracking-wide mb-1.5 block">
                      Sport (optional)
                    </label>
                    <select
                      value={selectedSport}
                      onChange={e => setSelectedSport(e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-orange-500"
                    >
                      <option value="">Auto-detect</option>
                      {SPORTS.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 uppercase tracking-wide mb-1.5 block">
                      Label (optional)
                    </label>
                    <input
                      type="text"
                      value={analysisTitle}
                      onChange={e => setAnalysisTitle(e.target.value)}
                      placeholder="e.g. Pre-season test"
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                {/* Analyze button */}
                <Button
                  onClick={inputMode === "link" ? handleAnalyzeLink : handleAnalyzeUpload}
                  disabled={isAnalyzing || (inputMode === "link" ? !videoUrl.trim() : !uploadFile)}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Analyzing Movement...
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 mr-2" />
                      Analyze Movement
                    </>
                  )}
                </Button>

                {!isAuthenticated && (
                  <p className="text-xs text-gray-500 text-center">
                    <span className="text-orange-400">Log in</span> to save analysis history
                  </p>
                )}
              </div>
            </div>

            {/* Video preview */}
            {(videoUrl || uploadPreviewUrl) && (
              <div className="bg-gray-900/60 rounded-2xl border border-gray-800 p-4">
                <div className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                  <Play className="w-4 h-4 text-orange-400" />
                  Video Preview
                </div>
                <VideoPreview url={uploadPreviewUrl ?? videoUrl} />
              </div>
            )}

            {/* Analysis error */}
            {analysisError && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-red-400">Analysis Failed</div>
                  <div className="text-sm text-red-300 mt-1">{analysisError}</div>
                  <button onClick={resetAnalysis} className="text-xs text-red-400 hover:text-red-300 mt-2 flex items-center gap-1">
                    <RotateCcw className="w-3 h-3" /> Try again
                  </button>
                </div>
              </div>
            )}

            {/* Analyzing spinner */}
            {isAnalyzing && (
              <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-6 text-center space-y-3">
                <div className="flex items-center justify-center gap-3">
                  <Loader2 className="w-6 h-6 text-orange-400 animate-spin" />
                  <span className="text-orange-300 font-semibold">AI is analyzing the video...</span>
                </div>
                <p className="text-sm text-gray-400">
                  Detecting drill patterns, scoring movement quality, and generating coaching cues. This takes 10–30 seconds.
                </p>
                <div className="flex justify-center gap-6 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><Activity className="w-3 h-3" /> Movement phases</span>
                  <span className="flex items-center gap-1"><Brain className="w-3 h-3" /> Biomechanics</span>
                  <span className="flex items-center gap-1"><Target className="w-3 h-3" /> Coaching cues</span>
                </div>
              </div>
            )}
          </div>

          {/* Right column: Results + History */}
          <div className="space-y-6">
            {analysisResult && analyzedVideoUrl ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-white flex items-center gap-2">
                    <Brain className="w-5 h-5 text-orange-400" />
                    Analysis Results
                  </h2>
                  <button
                    onClick={resetAnalysis}
                    className="text-xs text-gray-400 hover:text-white flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> New Analysis
                  </button>
                </div>
                <AnalysisResultPanel result={analysisResult} videoUrl={analyzedVideoUrl} />
              </div>
            ) : (
              /* Empty state / feature overview */
              <div className="space-y-4">
                <h2 className="text-base font-semibold text-white">What AI Analyzes</h2>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: Target, color: "text-orange-400", label: "Drill Detection", desc: "Identifies cone drill patterns automatically" },
                    { icon: Activity, color: "text-blue-400", label: "Movement Phases", desc: "Acceleration, cut, deceleration breakdown" },
                    { icon: Brain, color: "text-purple-400", label: "Biomechanics", desc: "6-metric radar: footwork, posture, arm drive" },
                    { icon: Star, color: "text-yellow-400", label: "Strengths", desc: "What the athlete is doing well" },
                    { icon: Zap, color: "text-lime-400", label: "Coaching Cues", desc: "Prioritized, actionable corrections" },
                    { icon: Shield, color: "text-red-400", label: "Injury Risk", desc: "Movement patterns that increase injury risk" },
                    { icon: TrendingUp, color: "text-emerald-400", label: "Drill Recs", desc: "3 drills to target detected weaknesses" },
                    { icon: Dumbbell, color: "text-cyan-400", label: "Sport Feedback", desc: "Position-specific recommendations" },
                  ].map(({ icon: Icon, color, label, desc }) => (
                    <div key={label} className="bg-gray-900/60 rounded-xl border border-gray-800 p-3 space-y-1">
                      <div className={`flex items-center gap-2 text-sm font-semibold ${color}`}>
                        <Icon className="w-4 h-4" />
                        {label}
                      </div>
                      <p className="text-xs text-gray-500">{desc}</p>
                    </div>
                  ))}
                </div>

                {/* Supported platforms */}
                <div className="bg-gray-900/60 rounded-xl border border-gray-800 p-4">
                  <div className="text-sm font-semibold text-gray-300 mb-3">Supported Video Sources</div>
                  <div className="space-y-2">
                    {[
                      { name: "YouTube", example: "youtube.com/watch?v=...", color: "text-red-400" },
                      { name: "Vimeo", example: "vimeo.com/...", color: "text-blue-400" },
                      { name: "Direct MP4/WebM", example: "cdn.example.com/video.mp4", color: "text-green-400" },
                      { name: "File Upload", example: "MP4, WebM, MOV — up to 500MB", color: "text-orange-400" },
                    ].map(({ name, example, color }) => (
                      <div key={name} className="flex items-center gap-3 text-sm">
                        <CheckCircle2 className={`w-4 h-4 ${color} shrink-0`} />
                        <div>
                          <span className="text-white font-medium">{name}</span>
                          <span className="text-gray-500 ml-2 text-xs">{example}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Analysis history */}
            {isAuthenticated && (
              <div className="bg-gray-900/60 rounded-2xl border border-gray-800 overflow-hidden">
                <div className="p-4 border-b border-gray-800 flex items-center justify-between">
                  <div className="text-sm font-semibold text-gray-300 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    Recent Analyses
                  </div>
                  {history && history.length > 0 && (
                    <span className="text-xs text-gray-500">{history.length} saved</span>
                  )}
                </div>

                {historyLoading ? (
                  <div className="p-6 text-center text-gray-500 text-sm">Loading history...</div>
                ) : !history || history.length === 0 ? (
                  <div className="p-6 text-center text-gray-500 text-sm">
                    No analyses yet — analyze a video to see history here
                  </div>
                ) : (
                  <div className="divide-y divide-gray-800">
                    {history.map(item => (
                      <div key={item.id} className="p-4 flex items-start gap-3 hover:bg-gray-800/30 transition-colors group">
                        <div className="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center shrink-0">
                          <Video className="w-4 h-4 text-orange-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-white truncate">
                            {item.title ?? "Untitled Analysis"}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            {item.drillPattern && (
                              <span className="text-xs text-lime-400">{item.drillPattern}</span>
                            )}
                            {item.movementScore !== null && item.movementScore !== undefined && (
                              <span className={`text-xs font-semibold ${getScoreColor(item.movementScore)}`}>
                                {item.movementScore}/100
                              </span>
                            )}
                            <Badge
                              variant="outline"
                              className={`text-xs ${
                                item.status === "complete"
                                  ? "border-emerald-500/30 text-emerald-400"
                                  : item.status === "failed"
                                  ? "border-red-500/30 text-red-400"
                                  : "border-yellow-500/30 text-yellow-400"
                              }`}
                            >
                              {item.status}
                            </Badge>
                          </div>
                          <div className="text-xs text-gray-500 mt-0.5">
                            {new Date(item.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-500 hover:text-red-400 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
