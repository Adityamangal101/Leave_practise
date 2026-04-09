const BASE_URL = "http://localhost:8000";

export function buildUrl(path: string) {
  return BASE_URL + path;
}

export async function api(endpoint: string, options: RequestInit = {}) {
  const res = await fetch(buildUrl(endpoint), {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  if (!res.ok) {
    throw new Error("API Error");
  }

  return res.json();
}