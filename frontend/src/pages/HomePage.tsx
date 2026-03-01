import { useState, useCallback } from "react";
import { Search, Sparkles, ArrowRight, Globe2, RotateCcw } from "lucide-react";
import MilestoneStepper, { Step } from "../components/MilestoneStepper";
import RestrictedDisplay from "../components/RestrictedDisplay";
import ResultsPanel from "../components/ResultsPanel";
import {
  checkRestricted,
  step1Validate,
  step2Source,
  step3Summarize,
  step4Applicability,
  step5Materiality,
} from "../services/api";

type Phase = "input" | "restricted" | "processing" | "done" | "error";

const INITIAL_STEPS: Step[] = [
  { id: 1, label: "URL Validation", status: "pending", description: "Checking robots.txt permissions" },
  { id: 2, label: "Source & Translation", status: "pending", description: "Crawling, fetching, and translating content" },
  { id: 3, label: "Summarization", status: "pending", description: "AI-powered regulatory triage summary" },
  { id: 4, label: "Applicability", status: "pending", description: "Forensic applicability assessment" },
  { id: 5, label: "Materiality", status: "pending", description: "Impact & materiality analysis" },
];

export default function HomePage() {
  const [url, setUrl] = useState("");
  const [phase, setPhase] = useState<Phase>("input");
  const [steps, setSteps] = useState<Step[]>(INITIAL_STEPS);
  const [errorMsg, setErrorMsg] = useState("");
  const [results, setResults] = useState<{
    summary: unknown;
    applicability: unknown;
    materiality: unknown;
  }>({ summary: null, applicability: null, materiality: null });

  const updateStep = useCallback(
    (id: number, update: Partial<Step>) => {
      setSteps((prev) =>
        prev.map((s) => (s.id === id ? { ...s, ...update } : s))
      );
    },
    []
  );

  const handleScrape = async () => {
    if (!url.trim()) return;

    // Ensure URL has protocol
    let fullUrl = url.trim();
    if (!fullUrl.startsWith("http://") && !fullUrl.startsWith("https://")) {
      fullUrl = "https://" + fullUrl;
    }

    setPhase("processing");
    setSteps(INITIAL_STEPS);
    setResults({ summary: null, applicability: null, materiality: null });
    setErrorMsg("");

    try {
      // Check restricted first
      const restricted = await checkRestricted(fullUrl);
      if (restricted.restricted) {
        setPhase("restricted");
        return;
      }

      // Step 1: URL Validation
      updateStep(1, { status: "active", description: "Fetching robots.txt..." });
      const step1Result = await step1Validate(fullUrl);
      if (!step1Result.allowed) {
        updateStep(1, { status: "error", description: "Scraping not allowed by robots.txt" });
        setErrorMsg("Scraping is not allowed by the website's robots.txt file.");
        setPhase("error");
        return;
      }
      updateStep(1, { status: "completed", description: "Robots.txt validated - scraping allowed" });

      const identifier = step1Result.identifier;

      // Step 2: Source & Translation
      updateStep(2, { status: "active", description: "Crawling and translating content..." });
      const step2Result = await step2Source(fullUrl, identifier);
      const filename = step2Result.filename;
      if (step2Result.status === "error") {
        updateStep(2, { status: "error", description: `Error: ${step2Result.error}` });
        setErrorMsg(step2Result.error || "Source & Translation failed");
        setPhase("error");
        return;
      }
      updateStep(2, { status: "completed", description: "Content crawled and translated" });

      // Step 3: Summarization
      updateStep(3, { status: "active", description: "Generating AI summary..." });
      const step3Result = await step3Summarize(fullUrl, identifier, filename);
      if (step3Result.status === "error") {
        updateStep(3, { status: "error", description: `Error: ${step3Result.error}` });
        setErrorMsg(step3Result.error || "Summarization failed");
        setPhase("error");
        return;
      }
      updateStep(3, { status: "completed", description: "Summary generated" });
      setResults((prev) => ({ ...prev, summary: step3Result.summary }));

      // Step 4: Applicability
      updateStep(4, { status: "active", description: "Analyzing applicability..." });
      const step4Result = await step4Applicability(fullUrl, identifier, filename);
      if (step4Result.status === "error") {
        updateStep(4, { status: "error", description: `Error: ${step4Result.error}` });
        setErrorMsg(step4Result.error || "Applicability analysis failed");
        setPhase("error");
        return;
      }
      updateStep(4, { status: "completed", description: "Applicability assessed" });
      setResults((prev) => ({ ...prev, applicability: step4Result.applicability }));

      // Step 5: Materiality
      updateStep(5, { status: "active", description: "Assessing materiality & impact..." });
      const step5Result = await step5Materiality(fullUrl, identifier, filename);
      if (step5Result.status === "error") {
        updateStep(5, { status: "error", description: `Error: ${step5Result.error}` });
        setErrorMsg(step5Result.error || "Materiality assessment failed");
        setPhase("error");
        return;
      }
      updateStep(5, { status: "completed", description: "Materiality & impact assessed" });
      setResults((prev) => ({ ...prev, materiality: step5Result.materiality }));

      setPhase("done");
    } catch (err) {
      const message = err instanceof Error ? err.message : "An unexpected error occurred";
      setErrorMsg(message);
      setPhase("error");
    }
  };

  const handleReset = () => {
    setUrl("");
    setPhase("input");
    setSteps(INITIAL_STEPS);
    setResults({ summary: null, applicability: null, materiality: null });
    setErrorMsg("");
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col">
      {/* Hero Section / Input */}
      {phase === "input" && (
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-16 animate-fadeIn">
          {/* Background decoration */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl" />
          </div>

          <div className="relative z-10 text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm mb-6">
              <Sparkles className="w-4 h-4" />
              AI-Powered Regulatory Analysis
            </div>
            <h1 className="text-5xl font-bold mb-4">
              <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent">
                Regulatory Web Scraper
              </span>
            </h1>
            <p className="text-gray-400 text-lg max-w-xl mx-auto">
              Enter a URL to analyze regulatory content with AI-powered summarization,
              applicability assessment, and materiality scoring.
            </p>
          </div>

          <div className="relative z-10 w-full max-w-2xl">
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl opacity-20 group-hover:opacity-30 blur transition-opacity" />
              <div className="relative flex items-center bg-gray-900 rounded-2xl border border-gray-700 overflow-hidden">
                <div className="pl-5">
                  <Globe2 className="w-5 h-5 text-gray-500" />
                </div>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleScrape()}
                  placeholder="Enter URL to analyze (e.g., https://www.ecb.europa.eu/...)"
                  className="flex-1 bg-transparent px-4 py-5 text-gray-200 placeholder-gray-500 outline-none text-lg"
                />
                <button
                  onClick={handleScrape}
                  disabled={!url.trim()}
                  className="mr-2 flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-cyan-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40"
                >
                  <Search className="w-4 h-4" />
                  Initialize Scrape
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Feature cards */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-4 mt-16 max-w-3xl w-full">
            {[
              { title: "URL Validation", desc: "Robots.txt compliance check", icon: "🔍" },
              { title: "AI Analysis", desc: "Summarize, assess applicability", icon: "🤖" },
              { title: "Impact Scoring", desc: "Materiality & risk assessment", icon: "📊" },
            ].map((f) => (
              <div
                key={f.title}
                className="p-5 rounded-xl bg-gray-900/50 border border-gray-800 hover:border-gray-700 transition-colors"
              >
                <div className="text-2xl mb-3">{f.icon}</div>
                <h3 className="text-gray-200 font-semibold mb-1">{f.title}</h3>
                <p className="text-gray-500 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Restricted URL Display */}
      {phase === "restricted" && (
        <div className="flex-1 flex items-center justify-center">
          <RestrictedDisplay url={url} onBack={handleReset} />
        </div>
      )}

      {/* Processing / Milestones */}
      {(phase === "processing" || phase === "error") && (
        <div className="flex-1 flex flex-col items-center py-12 px-4">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-100 mb-2">
              Analyzing: <span className="text-blue-400 font-mono text-lg">{url}</span>
            </h2>
            <p className="text-gray-500">Processing through the analysis pipeline...</p>
          </div>

          <MilestoneStepper steps={steps} />

          {phase === "error" && errorMsg && (
            <div className="mt-4 bg-red-500/10 border border-red-500/30 rounded-lg px-6 py-4 max-w-xl">
              <p className="text-red-400 text-sm">{errorMsg}</p>
            </div>
          )}

          {phase === "error" && (
            <button
              onClick={handleReset}
              className="mt-6 flex items-center gap-2 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-all border border-gray-700"
            >
              <RotateCcw className="w-4 h-4" />
              Start Over
            </button>
          )}
        </div>
      )}

      {/* Results */}
      {phase === "done" && (
        <div className="flex-1 py-8 px-4">
          <div className="text-center mb-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm mb-4">
              <Sparkles className="w-4 h-4" />
              Analysis Complete
            </div>
            <h2 className="text-2xl font-bold text-gray-100 mb-1">
              Results for{" "}
              <span className="text-blue-400 font-mono text-lg break-all">{url}</span>
            </h2>
          </div>

          <MilestoneStepper steps={steps} />

          <ResultsPanel
            summary={results.summary}
            applicability={results.applicability}
            materiality={results.materiality}
          />

          <div className="flex justify-center mt-8 pb-8">
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg shadow-blue-500/20"
            >
              <RotateCcw className="w-4 h-4" />
              Analyze Another URL
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
