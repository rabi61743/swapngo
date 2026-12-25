const API_URL = process.env.NEXT_PUBLIC_API_URL || "/api/v1";

async function request(path: string, options: RequestInit = {}) {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Something went wrong");
  }

  return data;
}

export const api = {
  // Auth
  signup: (body: { email: string; password: string; name: string }) =>
    request("/auth/signup", { method: "POST", body: JSON.stringify(body) }),

  login: (body: { email: string; password: string }) =>
    request("/auth/login", { method: "POST", body: JSON.stringify(body) }),

  me: () => request("/auth/me"),

  // Items
  listItems: (params?: Record<string, string>) => {
    const query = params ? "?" + new URLSearchParams(params).toString() : "";
    return request(`/items${query}`);
  },

  getItem: (id: string) => request(`/items/${id}`),

  createItem: (body: {
    title: string;
    description: string;
    category: string;
    condition: string;
    city: string;
    state: string;
    zip_code: string;
  }) => request("/items", { method: "POST", body: JSON.stringify(body) }),

  buyItem: (id: string) => request(`/items/${id}/buy`, { method: "POST" }),

  myItems: () => request("/my/items"),

  // Credits
  balance: () => request("/credits/balance"),

  transactions: () => request("/credits/transactions"),

  estimate: (category: string, condition: string) =>
    request(`/credits/estimate?category=${category}&condition=${condition}`),

  // Images
  uploadImages: async (itemId: string, files: File[]) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const formData = new FormData();
    files.forEach((file) => formData.append("images", file));

    const res = await fetch(`${API_URL}/items/${itemId}/images`, {
      method: "POST",
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: formData,
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Upload failed");
    return data;
  },

  deleteImage: (imageId: string) =>
    request(`/images/${imageId}`, { method: "DELETE" }),
};
