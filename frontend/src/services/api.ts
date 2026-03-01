const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || res.statusText);
  }
  return res.json();
}

// Scraper endpoints
export function checkRestricted(url: string) {
  return request<{ restricted: boolean; url: string }>("/api/scraper/check-restricted", {
    method: "POST",
    body: JSON.stringify({ url }),
  });
}

export function step1Validate(url: string) {
  return request<{
    step: number;
    status: string;
    allowed: boolean;
    robots_content: Record<string, unknown>;
    identifier: string;
    url: string;
    warning?: string;
  }>("/api/scraper/step1-validate", {
    method: "POST",
    body: JSON.stringify({ url }),
  });
}

export function step2Source(url: string, identifier: string, filename?: string) {
  return request<{
    step: number;
    status: string;
    identifier: string;
    crawl_result: unknown;
    fetch_result: unknown;
    translate_result: unknown;
    filename: string;
    error?: string;
  }>("/api/scraper/step2-source", {
    method: "POST",
    body: JSON.stringify({ url, identifier, filename }),
  });
}

export function step3Summarize(url: string, identifier: string, filename: string) {
  return request<{
    step: number;
    status: string;
    identifier: string;
    filename: string;
    summary: unknown;
    error?: string;
  }>("/api/scraper/step3-summarize", {
    method: "POST",
    body: JSON.stringify({ url, identifier, filename }),
  });
}

export function step4Applicability(url: string, identifier: string, filename: string) {
  return request<{
    step: number;
    status: string;
    identifier: string;
    filename: string;
    applicability: unknown;
    error?: string;
  }>("/api/scraper/step4-applicability", {
    method: "POST",
    body: JSON.stringify({ url, identifier, filename }),
  });
}

export function step5Materiality(url: string, identifier: string, filename: string) {
  return request<{
    step: number;
    status: string;
    identifier: string;
    filename: string;
    materiality: unknown;
    error?: string;
  }>("/api/scraper/step5-materiality", {
    method: "POST",
    body: JSON.stringify({ url, identifier, filename }),
  });
}

// Admin endpoints
export function getSettings() {
  return request<{
    max_level: number;
    user_agent: string;
    llm_id: string;
    crawl_delay: number;
    to_language: string;
    file_type: string;
  }>("/api/admin/settings");
}

export function updateSettings(settings: Record<string, unknown>) {
  return request<Record<string, unknown>>("/api/admin/settings", {
    method: "PUT",
    body: JSON.stringify(settings),
  });
}

export function getRestrictedUrls() {
  return request<string[]>("/api/admin/restricted-urls");
}

export function addRestrictedUrl(url: string) {
  return request<string[]>("/api/admin/restricted-urls", {
    method: "POST",
    body: JSON.stringify({ url }),
  });
}

export function removeRestrictedUrl(url: string) {
  return request<string[]>("/api/admin/restricted-urls", {
    method: "DELETE",
    body: JSON.stringify({ url }),
  });
}
