import { ShieldAlert, ArrowLeft } from "lucide-react";

interface RestrictedDisplayProps {
  url: string;
  onBack: () => void;
}

export default function RestrictedDisplay({ url, onBack }: RestrictedDisplayProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 animate-fadeIn">
      <div className="relative mb-8">
        <div className="w-32 h-32 rounded-full bg-red-500/10 flex items-center justify-center animate-pulse">
          <ShieldAlert className="w-16 h-16 text-red-500" />
        </div>
        <div className="absolute inset-0 w-32 h-32 rounded-full border-2 border-red-500/30 animate-ping" />
      </div>

      <h2 className="text-3xl font-bold text-red-400 mb-4 text-center">
        Access Restricted
      </h2>

      <p className="text-gray-400 text-center max-w-md mb-2">
        The URL you provided is on the restricted list and cannot be scraped.
      </p>

      <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-6 py-3 mb-8">
        <p className="text-red-300 font-mono text-sm break-all">{url}</p>
      </div>

      <p className="text-gray-500 text-sm text-center max-w-sm mb-8">
        This domain has been flagged as restricted by the administrator.
        Please contact your admin if you believe this is an error.
      </p>

      <button
        onClick={onBack}
        className="flex items-center gap-2 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-all duration-200 border border-gray-700 hover:border-gray-600"
      >
        <ArrowLeft className="w-4 h-4" />
        Try Another URL
      </button>
    </div>
  );
}
