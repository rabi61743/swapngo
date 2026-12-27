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

  itemLocations: () => request("/items/locations"),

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

  updateItem: (id: string, body: {
    title: string;
    description: string;
    category: string;
    condition: string;
    city: string;
    state: string;
    zip_code: string;
  }) => request(`/items/${id}`, { method: "PUT", body: JSON.stringify(body) }),

  removeItem: (id: string) => request(`/items/${id}`, { method: "DELETE" }),

  // credits is the price shown to the buyer; the API refuses if it has changed.
  buyItem: (id: string, credits: number) =>
    request(`/items/${id}/buy`, { method: "POST", body: JSON.stringify({ credits }) }),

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

  // Conversations / Messages
  listConversations: () => request("/conversations"),

  getConversation: (id: string) => request(`/conversations/${id}`),

  sendMessage: (convId: string, text: string) =>
    request(`/conversations/${convId}/messages`, { method: "POST", body: JSON.stringify({ text }) }),

  startConversation: (body: { recipient_id: number; item_id?: number; text: string }) =>
    request("/conversations", { method: "POST", body: JSON.stringify(body) }),

  // Reviews
  getItemReviews: (itemId: string) => request(`/items/${itemId}/reviews`),

  getSellerReviews: (sellerId: string) => request(`/sellers/${sellerId}/reviews`),

  getReviewStatus: (itemId: string) => request(`/items/${itemId}/review-status`),

  createReview: (body: { item_id: number; rating: number; text: string }) =>
    request("/reviews", { method: "POST", body: JSON.stringify(body) }),

  // Referrals
  getReferralCode: () => request("/referrals/code"),

  listReferrals: () => request("/referrals"),

  inviteByEmail: (email: string) =>
    request("/referrals/invite", { method: "POST", body: JSON.stringify({ email }) }),

  redeemReferral: (code: string) =>
    request(`/referrals/redeem/${code}`, { method: "POST" }),

  // Checklist
  getChecklist: () => request("/checklist"),

  toggleChecklist: (key: string, done: boolean) =>
    request("/checklist", { method: "POST", body: JSON.stringify({ key, done }) }),

  bulkUpdateChecklist: (items: { key: string; done: boolean }[]) =>
    request("/checklist", { method: "PUT", body: JSON.stringify(items) }),
};
