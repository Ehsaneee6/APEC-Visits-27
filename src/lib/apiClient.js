import { API_BASE_URL } from "./api";
import { handleTestRequest, isTestModeEnabled } from "./testModeStore";

export async function apiRequest(path, { method = "GET", body, headers = {}, query = {}, interviewToken } = {}) {
  if (isTestModeEnabled()) {
    return handleTestRequest(method, path, body, query);
  }

  const qs = new URLSearchParams();
  Object.entries(query).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
  });
  const queryString = qs.toString();
  const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}${queryString ? `?${queryString}` : ""}`;

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const finalHeaders = {
    Accept: "application/json",
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(interviewToken ? { "X-Interview-Token": interviewToken } : {}),
    ...headers,
  };

  const response = await fetch(url, {
    method,
    headers: finalHeaders,
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const validationMsgs = data?.errors ? Object.values(data.errors).flat().join(" ") : "";
    const error = new Error(validationMsgs || data?.message || data?.error || `Request failed (${response.status})`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}
