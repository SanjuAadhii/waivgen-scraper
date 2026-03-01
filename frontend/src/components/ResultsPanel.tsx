import { useState } from "react";
import { FileText, Shield, Scale, ChevronDown, ChevronUp } from "lucide-react";

interface ResultsPanelProps {
  summary: unknown;
  applicability: unknown;
  materiality: unknown;
}

function extractHtml(data: unknown): string {
  if (!data) return "<p>No data available</p>";
  if (typeof data === "string") return data;
  if (typeof data === "object" && data !== null) {
    const obj = data as Record<string, unknown>;
    // Try common response fields
    if (typeof obj.response === "string") return obj.response;
    if (typeof obj.result === "string") return obj.result;
    if (typeof obj.content === "string") return obj.content;
    if (typeof obj.body === "string") return obj.body;
    if (typeof obj.html === "string") return obj.html;
    if (typeof obj.output === "string") return obj.output;
    if (typeof obj.text === "string") return obj.text;
    if (typeof obj.message === "string") return obj.message;
    return `<pre>${JSON.stringify(data, null, 2)}</pre>`;
  }
  return `<p>${String(data)}</p>`;
}

interface AccordionCardProps {
  icon: React.ReactNode;
  title: string;
  color: string;
  data: unknown;
  defaultOpen?: boolean;
}

function AccordionCard({ icon, title, color, data, defaultOpen = false }: AccordionCardProps) {
  const [open, setOpen] = useState(defaultOpen);
  const html = extractHtml(data);

  return (
    <div className={`border rounded-xl overflow-hidden transition-all duration-300 ${
      open ? `border-${color}-500/40 shadow-lg shadow-${color}-500/5` : "border-gray-700/50"
    } bg-gray-900/50 backdrop-blur`}>
      <button
        onClick={() => setOpen(!open)}
        className={`w-full flex items-center justify-between px-6 py-4 hover:bg-gray-800/50 transition-colors`}
      >
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg bg-${color}-500/10`}>
            {icon}
          </div>
          <h3 className="text-lg font-semibold text-gray-200">{title}</h3>
        </div>
        {open ? (
          <ChevronUp className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400" />
        )}
      </button>
      {open && (
        <div className="px-6 pb-6 border-t border-gray-800">
          <div
            className="prose prose-invert prose-sm max-w-none mt-4
              prose-headings:text-gray-200 prose-p:text-gray-300
              prose-strong:text-gray-100 prose-li:text-gray-300
              prose-ul:text-gray-300"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      )}
    </div>
  );
}

export default function ResultsPanel({ summary, applicability, materiality }: ResultsPanelProps) {
  return (
    <div className="w-full max-w-4xl mx-auto space-y-4 py-8 animate-fadeIn">
      <h2 className="text-2xl font-bold text-gray-100 mb-6 text-center">
        Analysis Results
      </h2>
      <AccordionCard
        icon={<FileText className="w-5 h-5 text-blue-400" />}
        title="Summarization"
        color="blue"
        data={summary}
        defaultOpen={true}
      />
      <AccordionCard
        icon={<Shield className="w-5 h-5 text-amber-400" />}
        title="Applicability Assessment"
        color="amber"
        data={applicability}
      />
      <AccordionCard
        icon={<Scale className="w-5 h-5 text-purple-400" />}
        title="Materiality & Impact Assessment"
        color="purple"
        data={materiality}
      />
    </div>
  );
}
