"use client";

import { useState } from "react";
import { Link2, Copy, Check, Info, ExternalLink } from "lucide-react";
import { unfurlAndCleanUrl } from "@/app/actions";

export default function Home() {
  const [inputUrl, setInputUrl] = useState("");
  const [cleanedUrl, setCleanedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleProcess = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCleanedUrl(null);
    setCopied(false);

    if (!inputUrl.trim()) {
      setError("Please enter a url.");
      return;
    }

    setIsProcessing(true);
    const { cleanedUrl: result, error: resultError } = await unfurlAndCleanUrl(inputUrl);
    setIsProcessing(false);
    
    if (resultError) {
      setError(resultError);
    } else if (result) {
      setCleanedUrl(result);
    }
  };

  const handleCopy = async () => {
    if (!cleanedUrl) return;
    
    try {
      await navigator.clipboard.writeText(cleanedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy", err);
    }
  };

  return (
    <div className="flex flex-col min-h-screen relative p-6 sm:p-12">
      {/* Navigation */}
      <nav className="flex items-center justify-between w-full max-w-6xl mx-auto mb-16 sm:mb-32">
        <div className="flex items-base gap-2">
          <span className="font-bold tracking-tight text-xl">UATB</span>
          <span className="text-xs font-medium text-ink-muted bg-border-subtle/40 px-2 py-0.5 rounded-full inline-flex items-center">
            v1.0
          </span>
        </div>
        <div className="flex items-center gap-6 text-sm font-medium">
          <a href="#" className="text-ink-muted hover:text-ink transition-colors">GitHub</a>
          <a href="#" className="text-ink-muted hover:text-ink transition-colors">Issues</a>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center w-full max-w-3xl mx-auto">
        {/* Headline */}
        <div className="text-center mb-12 w-full">
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tighter text-balance mb-4">
            Strip the trackers.<br/>Just the link.
          </h1>
          <p className="text-lg text-ink-muted max-w-xl mx-auto font-medium">
            A premium, privacy-first utility to instantly untangle affiliate codes, marketing parameters, and ad trackers from any URL.
          </p>
        </div>

        {/* Core Tool Container */}
        <div className="w-full bg-canvas-card rounded-[2.5rem] p-4 sm:p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-border-subtle/50">
          <form onSubmit={handleProcess} className="flex flex-col gap-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                <Link2 className="w-5 h-5 text-ink-muted" strokeWidth={2.5}/>
              </div>
              <input
                type="text"
                value={inputUrl}
                onChange={(e) => { setInputUrl(e.target.value); setError(null); }}
                placeholder="Paste your messy URL here..."
                className="w-full h-16 sm:h-20 pl-14 pr-6 bg-canvas text-lg rounded-full border-none focus:ring-2 focus:ring-accent focus:outline-none placeholder:text-ink-muted/60 transition-shadow"
                autoComplete="off"
                spellCheck="false"
              />
              {error && (
                <div className="absolute -bottom-6 left-6 text-xs font-medium text-error flex items-center gap-1.5 opacity-90">
                  <Info className="w-3.5 h-3.5" />
                  {error}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isProcessing}
              className="w-full h-14 sm:h-16 flex items-center justify-center bg-accent hover:bg-accent-hover text-canvas font-medium text-lg rounded-full transition-colors active:scale-[0.98] duration-200 disabled:opacity-70 disabled:active:scale-100 disabled:cursor-not-allowed"
            >
              {isProcessing ? "Untangling..." : "Unaffiliate It"}
            </button>
          </form>

          {/* Output Area */}
          {cleanedUrl && (
            <div className="mt-8 pt-6 border-t border-border-subtle">
              <div className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-3 px-2">
                Pristine Destination
              </div>
              <div className="flex items-center gap-3 bg-canvas p-2 pl-6 rounded-full border border-border-subtle/30">
                <div className="flex-1 overflow-hidden">
                  <p className="truncate text-base font-medium select-all" title={cleanedUrl}>
                    {cleanedUrl}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={handleCopy}
                    title="Copy to clipboard"
                    className="flex items-center justify-center w-10 sm:w-12 h-10 sm:h-12 bg-canvas-card hover:bg-border-subtle/50 border border-border-subtle rounded-full transition-colors flex-shrink-0"
                  >
                    {copied ? (
                      <Check className="w-5 h-5 text-green-600 dark:text-green-400" strokeWidth={3} />
                    ) : (
                      <Copy className="w-5 h-5 text-ink-muted" strokeWidth={2.5} />
                    )}
                  </button>
                  <a
                    href={cleanedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open in new tab"
                    className="flex items-center justify-center w-10 sm:w-12 h-10 sm:h-12 bg-canvas-card hover:bg-border-subtle/50 border border-border-subtle rounded-full transition-colors flex-shrink-0 text-ink-muted hover:text-ink"
                  >
                    <ExternalLink className="w-5 h-5" strokeWidth={2.5} />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-6xl mx-auto mt-24 pb-6 text-center">
        <p className="text-sm font-medium text-ink-muted">
          A premium utility for pristine links. Use responsibly.
        </p>
      </footer>
    </div>
  );
}
