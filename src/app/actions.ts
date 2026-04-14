"use server";

import { cleanUrl } from "@/lib/utils";

const MAX_DEPTH = 5;

async function resolveDeepUrl(url: string, depth: number = 0): Promise<string> {
  if (depth >= MAX_DEPTH) return url;

  let currentUrl = url;

  // 1. Un-nest URLs hidden inside query parameters (e.g. ?url=https://...)
  try {
    const urlObj = new URL(currentUrl);
    let foundNested = false;
    for (const [key, value] of urlObj.searchParams.entries()) {
      if (/^https?:\/\//i.test(value)) {
        // We found an absolute URL nested in the query string
        currentUrl = decodeURIComponent(value);
        foundNested = true;
        break; // take the first one found
      }
    }
    
    if (foundNested) {
      return resolveDeepUrl(currentUrl, depth + 1);
    }
  } catch (e) {
    // Silent fail for parsing, continue to network layer
  }

  // 2. Network resolution: HTTP Redirects and HTML Meta Refreshes
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(currentUrl, {
      method: "GET",
      redirect: "follow",
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
      },
      signal: controller.signal,
    });

    clearTimeout(timeout);
    let resolvedUrl = response.url;

    // Check for JavaScript/HTML Meta Refreshes if it's an HTML page
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.toLowerCase().includes("text/html")) {
      const bodyStream = response.body;
      if (bodyStream) {
        // Read just the first chunk to prevent downloading massive files
        const reader = bodyStream.getReader();
        const { value } = await reader.read();
        
        if (value) {
          const textChunk = new TextDecoder().decode(value);
          // Regex to catch <meta http-equiv="refresh" content="0; url=https://example.com" />
          // Or <meta http-equiv='refresh' content='1;url=...'>
          const metaRefreshPattern = /<meta[^>]+http-equiv=["']?refresh["']?[^>]+content=["']?\d+;\s*url=([^"'>]+)["']?/i;
          const match = textChunk.match(metaRefreshPattern);

          if (match && match[1]) {
            let nextUrl = match[1].replace(/&amp;/g, '&');
            try {
              // Resolve relative meta redirects to absolute
              nextUrl = new URL(nextUrl, resolvedUrl).toString();
            } catch (err) {}
            
            reader.releaseLock();
            try { bodyStream.cancel(); } catch (e) {}

            return resolveDeepUrl(nextUrl, depth + 1);
          }
        }
        
        reader.releaseLock();
        try { bodyStream.cancel(); } catch (e) {}
      }
    } else {
      // If it's not HTML (e.g. an image, binary), immediately cancel the body download
      try { response.body?.cancel(); } catch (e) {}
    }

    // If fetch natively followed an HTTP redirect to a new URL, re-process that URL
    // since the new URL might contain nested query URLs
    if (resolvedUrl !== currentUrl) {
      return resolveDeepUrl(resolvedUrl, depth + 1);
    }

    return resolvedUrl;
  } catch (error) {
    // If the network request fails (e.g. CORS block from the server, DNS error), 
    // we gracefully fall back to the last known URL we extracted.
    return currentUrl;
  }
}

export async function unfurlAndCleanUrl(inputUrl: string): Promise<{ cleanedUrl: string | null; error: string | null }> {
  try {
    let preparedUrl = inputUrl.trim();
    if (!/^https?:\/\//i.test(preparedUrl)) {
      preparedUrl = `https://${preparedUrl}`;
    }

    // Pass it into our recursive deep resolver
    const finalUrl = await resolveDeepUrl(preparedUrl);

    // Pass the absolute final destination through our parameter stripper
    return cleanUrl(finalUrl);

  } catch (err) {
    return { cleanedUrl: null, error: "An unexpected error occurred while unfurling the link." };
  }
}
