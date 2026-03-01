import { useState, useEffect } from "react";
import { Save, Plus, Trash2, Settings, Shield, Loader2, Check } from "lucide-react";
import {
  getSettings,
  updateSettings,
  getRestrictedUrls,
  addRestrictedUrl,
  removeRestrictedUrl,
} from "../services/api";

export default function AdminPage() {
  const [settings, setSettings] = useState({
    max_level: 2,
    user_agent: "WaivgenResearchBot/1.0",
    llm_id: "anthropic.claude-3-7-sonnet-20250219-v1:0",
    crawl_delay: 1,
    to_language: "en",
    file_type: "html",
  });
  const [restrictedUrls, setRestrictedUrls] = useState<string[]>([]);
  const [newUrl, setNewUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [s, r] = await Promise.all([getSettings(), getRestrictedUrls()]);
        setSettings(s);
        setRestrictedUrls(r);
      } catch (err) {
        console.error("Failed to load settings:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSettings(settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error("Failed to save:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleAddUrl = async () => {
    if (!newUrl.trim()) return;
    try {
      const updated = await addRestrictedUrl(newUrl.trim());
      setRestrictedUrls(updated);
      setNewUrl("");
    } catch (err) {
      console.error("Failed to add URL:", err);
    }
  };

  const handleRemoveUrl = async (url: string) => {
    try {
      const updated = await removeRestrictedUrl(url);
      setRestrictedUrls(updated);
    } catch (err) {
      console.error("Failed to remove URL:", err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 animate-fadeIn">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-100 mb-2 flex items-center gap-3">
          <Settings className="w-8 h-8 text-blue-400" />
          Admin Settings
        </h1>
        <p className="text-gray-500">Configure scraper behavior, AI models, and restricted URLs.</p>
      </div>

      {/* Settings Card */}
      <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-200 mb-6 flex items-center gap-2">
          <Settings className="w-5 h-5 text-blue-400" />
          Scraper Configuration
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">Max Crawl Level</label>
            <input
              type="number"
              min={1}
              max={10}
              value={settings.max_level}
              onChange={(e) => setSettings({ ...settings, max_level: parseInt(e.target.value) || 1 })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">Crawl Delay (seconds)</label>
            <input
              type="number"
              min={0}
              max={30}
              value={settings.crawl_delay}
              onChange={(e) => setSettings({ ...settings, crawl_delay: parseInt(e.target.value) || 0 })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-400 mb-1.5">User Agent</label>
            <input
              type="text"
              value={settings.user_agent}
              onChange={(e) => setSettings({ ...settings, user_agent: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-400 mb-1.5">LLM Model ID</label>
            <input
              type="text"
              value={settings.llm_id}
              onChange={(e) => setSettings({ ...settings, llm_id: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-gray-200 font-mono text-sm focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">Target Language</label>
            <input
              type="text"
              value={settings.to_language}
              onChange={(e) => setSettings({ ...settings, to_language: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">File Type</label>
            <input
              type="text"
              value={settings.file_type}
              onChange={(e) => setSettings({ ...settings, file_type: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-cyan-600 disabled:opacity-50 transition-all shadow-lg shadow-blue-500/20"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : saved ? (
              <Check className="w-4 h-4" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saved ? "Saved!" : "Save Settings"}
          </button>
        </div>
      </div>

      {/* Restricted URLs Card */}
      <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
        <h2 className="text-xl font-semibold text-gray-200 mb-6 flex items-center gap-2">
          <Shield className="w-5 h-5 text-red-400" />
          Restricted URLs
        </h2>
        <p className="text-gray-500 text-sm mb-4">
          Domains added here will be blocked from scraping.
        </p>

        <div className="flex gap-2 mb-6">
          <input
            type="text"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddUrl()}
            placeholder="Add a domain (e.g., example.com)"
            className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-gray-200 placeholder-gray-500 focus:outline-none focus:border-red-500/50 transition-colors"
          />
          <button
            onClick={handleAddUrl}
            disabled={!newUrl.trim()}
            className="flex items-center gap-1.5 px-5 py-2.5 bg-red-500/10 text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/20 disabled:opacity-40 transition-all"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>

        <div className="space-y-2 max-h-80 overflow-y-auto">
          {restrictedUrls.map((u) => (
            <div
              key={u}
              className="flex items-center justify-between px-4 py-3 bg-gray-800/50 rounded-lg border border-gray-700/50 group"
            >
              <span className="text-gray-300 font-mono text-sm">{u}</span>
              <button
                onClick={() => handleRemoveUrl(u)}
                className="text-gray-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {restrictedUrls.length === 0 && (
            <p className="text-gray-600 text-center py-8">No restricted URLs configured.</p>
          )}
        </div>
      </div>
    </div>
  );
}
