const baseUrl = import.meta.env.VITE_API_URL;

if (!baseUrl) {
  throw new Error(
    "VITE_API_URL is missing. Add it to client/.env and restart the dev server.",
  );
}

let getToken = () => null;

export function setAuthTokenGetter(fn) {
  getToken = fn;
}

export async function apiGet(path) {
  const response = await fetch(`${baseUrl}${path}`);

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.json();
}

export async function getHealth() {
  const response = await fetch(`${baseUrl}/health`);

  // 503 = API up but database down. The body still has useful fields.
  if (response.ok || response.status === 503) {
    try {
      return await response.json();
    } catch {
      throw new Error(`Invalid response (status ${response.status})`);
    }
  }

  throw new Error(`Request failed with status ${response.status}`);
}

// General JSON request helper: attaches Bearer token, sends cookies, throws on error
export async function apiRequest(path, { method = "GET", body } = {}) {
  const headers = {};
  const token = getToken(); // called on every request, so it is never stale

  if (body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    credentials: "include", // needed so the refresh cookie is sent/received
    body: body ? JSON.stringify(body) : undefined,
  });

  // Some responses may have no JSON body, so parse safely
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(
      data?.message || `Request failed (${response.status})`,
    );
    error.status = response.status;
    error.data = data; // keep the full server response (e.g. field errors)
    throw error;
  }

  return data;
}
