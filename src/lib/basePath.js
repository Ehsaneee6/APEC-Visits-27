const KNOWN_ROUTES = ["/apply", "/choose", "/interview", "/admin", "/dashboard", "/feedback", "/ranking", "/leaderboard"];

/**
 * Dynamically detects the Hostinger subfolder (e.g. "/visits27", "/visits27_test", or "")
 * from the current URL so the same build works in any folder name.
 */
export function getDynamicBasename() {
  if (typeof window === "undefined") {
    return import.meta.env.BASE_URL.replace(/\/$/, "") || "/";
  }

  const path = window.location.pathname;
  for (const route of KNOWN_ROUTES) {
    const idx = path.indexOf(route);
    if (idx >= 0) {
      return path.slice(0, idx) || "/";
    }
  }

  return path.replace(/\/+$/, "") || "/";
}

export function getDynamicBaseUrl() {
  const base = getDynamicBasename();
  return base === "/" ? "/" : `${base}/`;
}
