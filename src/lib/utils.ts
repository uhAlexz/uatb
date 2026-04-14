export const KNOWN_TRACKING_PARAMS = [
  "tag",            // Amazon
  "ref",            // Amazon & general
  "aff",            // General affiliate
  "utm_source",     // Google Analytics
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",          // Google Ads
  "fbclid",         // Facebook
  "igshid",         // Instagram
  "_encoding",      // Amazon
  "linkCode",       // Amazon
  "camp",
  "creative",
  "creativeASIN",
  "smid",
];

export function cleanUrl(inputUrl: string): { cleanedUrl: string | null; error: string | null } {
  try {
    // Basic verification - URL constructor will throw if invalid
    // If it lacks a protocol, prepend https://
    let preparedUrl = inputUrl.trim();
    if (!/^https?:\/\//i.test(preparedUrl)) {
      preparedUrl = `https://${preparedUrl}`;
    }

    const url = new URL(preparedUrl);

    // 1. Strip known tracking search parameters
    const paramsToDelete: string[] = [];
    url.searchParams.forEach((_, key) => {
      // Case-insensitive match for tracking parameters
      if (KNOWN_TRACKING_PARAMS.some(p => p.toLowerCase() === key.toLowerCase())) {
        paramsToDelete.push(key);
      }
    });

    paramsToDelete.forEach(p => url.searchParams.delete(p));

    // 2. Pathname cleanup (e.g., Amazon /ref=...)
    // Amazon links often have /ref=... in the path before the query string
    // We regex replace /ref=.*?(/|$)
    let newPathname = url.pathname;
    
    // Pattern to catch /ref=something/ or /ref=something at the end
    const refPattern = /\/ref=[^/?#]+(\/|$)/i;
    newPathname = newPathname.replace(refPattern, '/');

    // Clean up multiple trailing slashes if they were created, but keep a single one if it was there
    newPathname = newPathname.replace(/\/+$/, '');
    if (newPathname === '') newPathname = '/';

    url.pathname = newPathname;

    return { cleanedUrl: url.toString(), error: null };
  } catch (error) {
    return { cleanedUrl: null, error: "Please enter a valid URL." };
  }
}
