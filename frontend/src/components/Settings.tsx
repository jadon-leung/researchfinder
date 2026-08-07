"use client";

import { useState, useEffect } from "react";
import {
  getStoredConfig,
  saveConfig,
  clearConfig,
  type LLMProvider,
} from "@/lib/llm";

interface SettingsProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Settings({ isOpen, onClose }: SettingsProps) {
  const [apiKey, setApiKey] = useState("");
  const [provider, setProvider] = useState<LLMProvider>("openai");
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const config = getStoredConfig();
    if (config) {
      setApiKey(config.apiKey);
      setProvider(config.provider);
    }
  }, [isOpen]);

  const handleSave = () => {
    if (apiKey.trim()) {
      saveConfig({ apiKey: apiKey.trim(), provider });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const handleClear = () => {
    clearConfig();
    setApiKey("");
    setProvider("openai");
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-rise w-full max-w-md overflow-hidden rounded-[4px] border-2 border-ink bg-paper-raised shadow-[8px_8px_0_0_rgb(32_26_16)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b-2 border-ink bg-paper-card p-5">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">Settings</h2>
            <p className="mt-1 text-sm text-ink-2">
              Add an API key to enable AI-powered summaries
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 rounded-[3px] border-2 border-ink bg-paper-raised p-1.5 transition-colors hover:bg-accent hover:text-accent-ink"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div>
            <label className="mb-2 block font-mono text-xs uppercase tracking-wide text-ink-2">
              LLM Provider
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setProvider("openai")}
                className={`rounded-[3px] border-2 p-3 text-left transition-colors ${
                  provider === "openai"
                    ? "border-accent-2 bg-accent-2-soft"
                    : "border-line-strong hover:border-ink"
                }`}
              >
                <div className="text-sm font-semibold text-ink">OpenAI</div>
                <div className="font-mono text-xs text-ink-2">GPT-4o Mini</div>
              </button>
              <button
                onClick={() => setProvider("anthropic")}
                className={`rounded-[3px] border-2 p-3 text-left transition-colors ${
                  provider === "anthropic"
                    ? "border-accent bg-accent-soft"
                    : "border-line-strong hover:border-ink"
                }`}
              >
                <div className="text-sm font-semibold text-ink">Anthropic</div>
                <div className="font-mono text-xs text-ink-2">Claude Haiku 4.5</div>
              </button>
            </div>
          </div>

          <div>
            <label className="mb-2 block font-mono text-xs uppercase tracking-wide text-ink-2">
              API Key
            </label>
            <div className="relative">
              <input
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={provider === "openai" ? "sk-..." : "sk-ant-..."}
                className="w-full rounded-[3px] border-2 border-line-strong bg-paper px-3.5 py-2.5 pr-11 font-mono text-sm text-ink outline-none focus:border-accent"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                aria-label={showKey ? "Hide key" : "Show key"}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-[3px] p-1.5 text-ink-2 transition-colors hover:bg-line"
              >
                {showKey ? (
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
            <p className="mt-2 text-xs text-ink-3">
              Stored locally in your browser and sent directly to{" "}
              {provider === "openai" ? "OpenAI" : "Anthropic"} — never through our servers.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between border-t-2 border-ink bg-paper-card p-5">
          <button
            onClick={handleClear}
            className="font-mono text-xs font-medium uppercase tracking-wide text-accent underline decoration-2 underline-offset-4 hover:text-accent-hover"
          >
            Clear Key
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="rounded-[3px] px-4 py-2 text-sm font-medium text-ink-2 transition-colors hover:bg-line"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!apiKey.trim()}
              className="flex items-center gap-2 rounded-[3px] border-2 border-ink bg-accent px-4 py-2 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:border-line-strong disabled:bg-line disabled:text-ink-3"
            >
              {saved ? "Saved!" : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
