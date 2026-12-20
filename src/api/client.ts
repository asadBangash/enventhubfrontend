const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api").replace(/\/$/, "");
export const apiAssetUrl = (asset: string) => /^https?:\/\//i.test(asset) ? asset : new URL(asset, new URL(API_BASE_URL).origin).toString();

export type ApiFailure = Error & { status?: number; details?: unknown };
type Envelope<T> = { success: boolean; data: T; message?: string; errors?: unknown };

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const response = await fetch(API_BASE_URL + (path.startsWith("/") ? path : "/" + path), {
    ...init, headers, credentials: "include",
  });
  const body = response.status === 204 ? null : await response.json().catch(() => null) as Envelope<T> | null;
  if (!response.ok || (body && !body.success)) {
    const details = body?.errors as { fieldErrors?: Record<string, string[]> } | undefined;
    const validationMessages = Object.entries(details?.fieldErrors || {}).flatMap(([field, messages]) => messages.map((message) => `${field}: ${message}`));
    const message = body?.message === "Request data is invalid." && validationMessages.length
      ? validationMessages.join(" ")
      : body?.message || "Request failed (" + response.status + ").";
    const error = new Error(message) as ApiFailure;
    error.status = response.status;
    error.details = body?.errors;
    throw error;
  }
  return (body?.data ?? null) as T;
}
const json = (method: string, body?: unknown): RequestInit => ({ method, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) => request<T>(path, json("POST", body)),
  upload: <T>(path: string, body: FormData) => request<T>(path, { method: "POST", body }),
  patch: <T>(path: string, body?: unknown) => request<T>(path, json("PATCH", body)),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};
export type Page<T> = { items: T[]; pagination?: { page: number; pageSize: number; total: number; pages: number } };
export type User = { id: number; name: string; email: string; role: "buyer" | "seller" | "admin"; buyerProfile?: { phone?: string | null; avatarUrl?: string | null } | null; sellerProfile?: { businessName?: string | null; location?: string | null; isVerified?: boolean } | null };
export type Listing = {
  id: number;
  sellerId: number;
  title: string;
  description: string;
  location: string | null;
  price: string | number;
  currency: string;
  status: string;
  createdAt?: string | null;
  features?: string | null;
  terms?: string | null;
  category: { id: number; name: string; slug: string };
  images: { id: number; url: string; altText?: string | null }[];
  seller: { id: number; name: string; sellerProfile?: { businessName?: string | null; location?: string | null; isVerified?: boolean } | null };
  packages?: Array<{ id: number; tier: string; name: string; price: number; inclusions: string }>;
  rating?: { average: number | null; count: number };
  views?: number;
  isFeatured?: boolean;
};
export type EventRecord = {
  id: number;
  name: string;
  category: string;
  eventDate: string;
  eventTime: string;
  location: string;
  guests: number;
  budget: string | number;
  description: string | null;
  services: string[];
  serviceItems?: Array<{ id: number; name: string; status: string }>;
  status: string;
};
export type Booking = {
  id: number;
  buyerId: number;
  sellerId: number;
  listingId: number | null;
  eventId?: number | null;
  eventDate: string | null;
  eventTime?: string | null;
  location?: string | null;
  requirements?: string | null;
  eventPhase?: string;
  awaitingBuyerConfirmation?: boolean;
  buyerConfirmedAt?: string | null;
  rejectedReason?: string | null;
  amount: string | number;
  currency: string;
  status: string;
  payoutStatus?: string | null;
  payment?: {
    id: number;
    method: string;
    amount: number;
    status: string;
    escrowState?: string;
    capturedAt?: string | null;
  } | null;
  commission?: { rate: number; amount: number; sellerNet: number };
  listing?: { id: number; title: string; location: string | null } | null;
  buyer?: { id: number; name: string };
  seller?: { id: number; name: string; sellerProfile?: { businessName?: string | null } | null };
};
export type ServiceRequest = {
  id: number;
  buyerId: number;
  sellerId: number | null;
  eventId?: number | null;
  listing?: { id: number; title: string } | null;
  title: string;
  eventDate: string | null;
  location: string | null;
  minBudget: string | number | null;
  maxBudget: string | number | null;
  details: string;
  status: string;
  buyer?: { id: number; name: string };
  offers?: Offer[];
};
export type Offer = { id: number; requestId: number; sellerId: number; amount: string | number; currency: string; description: string; status: string; seller?: { name: string } };
export const authApi = {
  config: () => api.get<{ googleEnabled: boolean; googleClientId: string }>("/auth/config"),
  me: () => api.get<User>("/auth/me"),
  login: (email: string, password: string) => api.post<User>("/auth/login", { email, password }),
  googleLogin: (credential: string, role: "buyer" | "seller") =>
    api.post<User>("/auth/google", { credential, role }),
  register: (input: {
    name: string;
    email: string;
    password: string;
    role: "buyer" | "seller";
    phone?: string;
    city?: string;
    organizationName?: string;
    businessName?: string;
    contactPerson?: string;
    description?: string;
    experienceYears?: number;
    website?: string;
    serviceAreas?: string;
    primaryCategoryId?: number;
  }) => api.post<User>("/auth/register", input),
  forgotPassword: (email: string) => api.post<null>("/auth/forgot-password", { email }),
  resetPassword: (token: string, newPassword: string) => api.post<null>("/auth/reset-password", { token, newPassword }),
  logout: () => api.post<null>("/auth/logout"),
};
export type ListingImage = { id: number; url: string; altText?: string | null };

export const listingApi = {
  list: (params: Record<string, string | number | boolean | undefined> = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => { if (value !== undefined && value !== "") query.set(key, String(value)); });
    return api.get<Page<Listing>>("/listings" + (query.size ? "?" + query : ""));
  },
  get: (id: number) => api.get<Listing>("/listings/" + id),
  create: (input: unknown) => api.post<Listing>("/listings", input),
  update: (id: number, input: unknown) => api.patch<Listing>("/listings/" + id, input),
  archive: (id: number) => api.delete("/listings/" + id),
  addImage: (listingId: number, file: File, altText?: string) => {
    const body = new FormData();
    body.append("file", file);
    if (altText?.trim()) body.append("altText", altText.trim());
    return api.upload<ListingImage>(`/listings/${listingId}/images`, body);
  },
  removeImage: (listingId: number, imageId: number) => api.delete(`/listings/${listingId}/images/${imageId}`),
};
export const eventApi = {
  list: () => api.get<Page<EventRecord>>("/events"),
  get: (id: number) => api.get<EventRecord>("/events/" + id),
  create: (input: unknown) => api.post<EventRecord>("/events", input),
  update: (id: number, input: unknown) => api.patch<EventRecord>("/events/" + id, input),
  delete: (id: number) => api.delete("/events/" + id),
};
export const requestApi = {
  list: () => api.get<Page<ServiceRequest>>("/requests"),
  create: (input: unknown) => api.post<ServiceRequest>("/requests", input),
  offer: (id: number, input: unknown) => api.post<Offer>("/requests/" + id + "/offers", input),
  decline: (id: number) => api.post("/requests/" + id + "/decline"),
  acceptOffer: (id: number) => api.post<Booking>("/offers/" + id + "/accept"),
  declineOffer: (id: number) => api.post("/offers/" + id + "/decline"),
};
export const bookingApi = {
  list: () => api.get<Page<Booking>>("/bookings"),
  get: (id: number) => api.get<Booking>("/bookings/" + id),
  create: (input: {
    listingId: number;
    eventId?: number;
    eventDate: string;
    eventTime?: string;
    location?: string;
    requirements?: string;
    packageTier?: "BASIC" | "STANDARD" | "PREMIUM";
    amount?: number;
  }) => api.post<Booking>("/bookings", input),
  updateStatus: (id: number, status: string, note?: string) => api.patch<Booking>("/bookings/" + id + "/status", { status, note }),
  requestCompletion: (id: number) => api.post<Booking>("/bookings/" + id + "/request-completion"),
  confirmCompletion: (id: number) => api.post<Booking>("/bookings/" + id + "/confirm-completion"),
};
export const disputeApi = {
  create: (body: { bookingId: number; description: string }) => api.post("/disputes", body),
};
export const paymentApi = {
  config: () =>
    api.get<{
      stripeEnabled: boolean;
      publishableKey: string;
      currency: string;
      jazzcashEnabled: boolean;
      easypaisaEnabled: boolean;
      stripeConnectEnabled: boolean;
      demoEnabled: boolean;
      demoUsesStripe: boolean;
      stripeKeysMissing?: boolean;
      stripeTestCardHint?: string;
      pkrCheckout: boolean;
    }>("/payments/config"),
  abandon: (bookingId: number) => api.post<{ released: boolean }>("/payments/abandon", { bookingId }),
  checkout: (bookingId: number) => api.post<{ url: string; sessionId: string }>("/payments/checkout", { bookingId }),
  jazzcashCheckout: (bookingId: number) =>
    api.post<{ action: string; method: string; fields: Record<string, string> }>("/payments/jazzcash/checkout", {
      bookingId,
    }),
  easypaisaCheckout: (bookingId: number) =>
    api.post<{ action: string; method: string; fields: Record<string, string> }>("/payments/easypaisa/checkout", {
      bookingId,
    }),
  confirmSession: (bookingId: number, sessionId: string) =>
    api.post<{ booking: Booking }>("/payments/confirm-session", { bookingId, sessionId }),
  request: (bookingId: number) => api.post("/payments", { bookingId, idempotencyKey: crypto.randomUUID() }),
};
export const paymentMethodApi = {
  list: () => api.get<Array<Record<string, unknown>>>("/payment-methods"),
  stripeSetup: () => api.post<{ url: string }>("/payment-methods/stripe-setup"),
  addPayout: (body: { label: string; accountHolder: string; accountNumber: string; bankName?: string }) =>
    api.post("/payment-methods/payout", body),
  remove: (id: number) => api.delete("/payment-methods/" + id),
};
export const payoutApi = {
  balance: () => api.get<{ availableBalance: number; currency: string }>("/payouts/balance"),
  stripeConnectStatus: () =>
    api.get<{
      enabled: boolean;
      accountId: string | null;
      detailsSubmitted: boolean;
      payoutsEnabled: boolean;
    }>("/payouts/stripe-connect/status"),
  stripeConnectOnboard: () => api.post<{ url: string; accountId: string }>("/payouts/stripe-connect/onboard"),
  list: () => api.get<Page<Record<string, unknown>>>("/payouts"),
  create: (body: { amount: number; payoutMethodId?: number; note?: string }) => api.post("/payouts", body),
};
export const sellerEarningsApi = {
  list: () => api.get<Page<Record<string, unknown>> & { summary?: Record<string, number> }>("/seller/earnings"),
};
export type SellerProfile = {
  id: number;
  userId: number;
  email: string;
  phone?: string | null;
  businessName: string;
  contactPerson?: string | null;
  description?: string | null;
  location?: string | null;
  website?: string | null;
  experienceYears?: number | null;
  primaryCategoryId?: number | null;
  isVerified?: boolean;
  verificationStatus?: string;
  logoUrl?: string | null;
  coverUrl?: string | null;
  phone?: string | null;
  email?: string;
};

export const sellerApi = {
  profile: () => api.get<SellerProfile>("/seller/profile"),
  updateProfile: (input: unknown) => api.patch<SellerProfile>("/seller/profile", input),
  stats: () =>
    api.get<{
      newRequests: number;
      pendingBookings: number;
      activeBookings: number;
      completedBookings: number;
      averageRating: number;
      reviewCount: number;
      activeServices: number;
      netEarnings: number;
      totalCommission: number;
    }>("/seller/stats"),
  portfolio: () => api.get<Array<{ id: number; imageUrl: string; title: string; description?: string | null }>>("/seller/portfolio"),
  verification: () => api.get<unknown[]>("/verification"),
  uploadVerificationDocument: (file: File) => {
    const body = new FormData();
    body.set("file", file);
    return api.upload<{ url: string }>("/verification/documents", body);
  },
  submitVerification: (input: { documentType?: string; documentUrl?: string; note?: string }) =>
    api.post("/verification", input),
  uploadLogo: (file: File) => {
    const body = new FormData();
    body.set("file", file);
    return api.upload<{ logoUrl: string }>("/seller/profile/logo", body);
  },
  uploadAvatar: (file: File) => {
    const body = new FormData();
    body.set("file", file);
    return api.upload<{ avatarUrl: string }>("/seller/profile/avatar", body);
  },
};

export type FeaturedProvider = {
  id: number;
  name: string;
  specialty: string;
  location: string | null;
  logoUrl: string | null;
  rating: number | null;
  reviewCount: number;
  completedEvents: number;
};

export const publicSellerApi = {
  featured: (limit = 6) => api.get<FeaturedProvider[]>("/sellers/featured/list?limit=" + limit),
};
export const userApi = {
  profile: () => api.get<User>("/users/me"),
  updateProfile: (input: unknown) => api.patch<User>("/users/me", input),
  changePassword: (currentPassword: string, newPassword: string) =>
    api.patch<null>("/users/me/password", { currentPassword, newPassword }),
};
export const reviewApi = {
  list: (sellerId?: number) => api.get<Page<Record<string, unknown>>>("/reviews" + (sellerId ? "?sellerId=" + sellerId : "")),
  create: (input: unknown) => api.post("/reviews", input),
};
export const messageApi = {
  conversations: () => api.get<Page<Record<string, any>>>("/messages"),
  messages: (id: number) => api.get<Page<Record<string, any>>>("/messages?conversationId=" + id),
  send: (recipientId: number, body: string) => api.post("/messages", { recipientId, body }),
};
export const categoryApi = { list: () => api.get<Array<{ id: number; name: string; slug: string }>>("/categories") };

export type AdminDashboard = {
  buyers: number;
  sellers: number;
  activeListings: number;
  pendingListings: number;
  pendingVerifications: number;
  openDisputes: number;
  totalBookings: number;
  completedBookings: number;
  pendingBookings?: number;
  confirmedBookings?: number;
  inProgressBookings?: number;
  cancelledBookings?: number;
  totalRevenue: number;
  totalCommission: number;
  recentBookings: Array<{
    id: number;
    buyer: string;
    seller: string;
    service: string | null;
    amount: number;
    status: string;
    createdAt: string;
  }>;
};

export type AdminSeller = {
  id: number;
  businessName: string | null;
  owner: string;
  email: string;
  location: string | null;
  status: string;
  verificationStatus: string | null;
  isVerified: boolean;
  bookings: number;
  rating: number | null;
  reviewCount: number;
  joined: string;
};

export const adminApi = {
  dashboard: () => api.get<AdminDashboard>("/admin/dashboard"),
  sellers: (params: Record<string, string | number | undefined> = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== "") query.set(key, String(value));
    });
    return api.get<Page<AdminSeller>>("/admin/sellers" + (query.size ? "?" + query : ""));
  },
  decideSeller: (sellerId: number, body: { decision: "approved" | "rejected"; reviewNote?: string }) =>
    api.patch<{ id: number; verificationStatus: string; isVerified: boolean }>(`/admin/sellers/${sellerId}/verification`, body),
  listings: (params: Record<string, string | number | undefined> = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== "") query.set(key, String(value));
    });
    return api.get<Page<Listing>>("/admin/listings" + (query.size ? "?" + query : ""));
  },
  moderateListing: (id: number, status: "APPROVED" | "REJECTED") =>
    api.patch<{ id: number; title: string; status: string }>(`/admin/listings/${id}/status`, { status }),
  verificationRequests: (status?: string) =>
    api.get<Page<Record<string, unknown>>>("/admin/verification" + (status ? "?status=" + status : "")),
  decideVerificationRequest: (id: number, body: { decision: "approved" | "rejected"; reviewNote?: string }) =>
    api.patch(`/admin/verification/${id}`, body),
  bookings: (params: Record<string, string | number | undefined> = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== "") query.set(key, String(value));
    });
    return api.get<Page<AdminBooking>>("/admin/bookings" + (query.size ? "?" + query : ""));
  },
  payments: (params: Record<string, string | number | undefined> = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== "") query.set(key, String(value));
    });
    return api.get<Page<AdminPayment>>("/admin/payments" + (query.size ? "?" + query : ""));
  },
  commissions: (params: Record<string, string | number | undefined> = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== "") query.set(key, String(value));
    });
    return api.get<Page<AdminCommission> & { summary?: { totalCommission: number; totalSellerNet: number } }>(
      "/admin/commissions" + (query.size ? "?" + query : ""),
    );
  },
  reports: (months = 6) => api.get<AdminReports>("/admin/reports?months=" + months),
  commissionSettings: () =>
    api.get<{ defaultRate: number; categoryRates: Record<string, number> }>("/admin/commission-settings"),
  updateCommissionSettings: (body: { defaultRate?: number; categoryRates?: Record<string, number> }) =>
    api.patch<{ defaultRate: number; categoryRates: Record<string, number> }>("/admin/commission-settings", body),
  paymentSettings: () => api.get<PaymentGatewaySettings>("/admin/payment-settings"),
  updatePaymentSettings: (body: PaymentGatewaySettings["settings"]) =>
    api.patch<PaymentGatewaySettings>("/admin/payment-settings", body),
  oauthSettings: () => api.get<{ googleClientId: string; googleFromEnv: boolean }>("/admin/oauth-settings"),
  updateOauthSettings: (body: { googleClientId: string }) =>
    api.patch<{ googleClientId: string; googleFromEnv: boolean }>("/admin/oauth-settings", body),
  users: (params: Record<string, string | number | undefined> = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== "") query.set(key, String(value));
    });
    return api.get<Page<AdminUser>>("/admin/users" + (query.size ? "?" + query : ""));
  },
  setUserStatus: (userId: number, status: "active" | "suspended") =>
    api.patch<{ id: number; status: string }>(`/admin/users/${userId}/status`, { status }),
  getUser: (id: number) => api.get<AdminUserDetail>(`/admin/users/${id}`),
  updateUser: (id: number, body: Partial<{ name: string; email: string; phone: string | null; city: string | null; status: "active" | "suspended" }>) =>
    api.patch(`/admin/users/${id}`, body),
  deleteUser: (id: number) => api.delete<{ id: number }>(`/admin/users/${id}`),
  bulkDeleteUsers: (ids: number[]) => api.post<{ deleted: number }>("/admin/users/bulk-delete", { ids }),
  getListing: (id: number) => api.get<Listing>(`/admin/listings/${id}`),
  updateListing: (
    id: number,
    body: Partial<{ title: string; description: string; price: number; location: string | null; status: string }>,
  ) => api.patch(`/admin/listings/${id}`, body),
  deleteListing: (id: number) => api.delete<{ id: number }>(`/admin/listings/${id}`),
  bulkDeleteListings: (ids: number[]) => api.post<{ deleted: number }>("/admin/listings/bulk-delete", { ids }),
  getBooking: (id: number) => api.get<AdminBookingDetail>(`/admin/bookings/${id}`),
  updateBooking: (id: number, body: Partial<{ status: string; amount: number; note: string | null }>) => api.patch(`/admin/bookings/${id}`, body),
  deleteBooking: (id: number) => api.delete<{ id: number }>(`/admin/bookings/${id}`),
  bulkDeleteBookings: (ids: number[]) => api.post<{ deleted: number }>("/admin/bookings/bulk-delete", { ids }),
  getPayment: (id: number) => api.get<AdminPaymentDetail>(`/admin/payments/${id}`),
  updatePayment: (id: number, body: Partial<{ status: string; method: string }>) => api.patch(`/admin/payments/${id}`, body),
  deletePayment: (id: number) => api.delete<{ id: number }>(`/admin/payments/${id}`),
  bulkDeletePayments: (ids: number[]) => api.post<{ deleted: number }>("/admin/payments/bulk-delete", { ids }),
  getCommission: (id: number) => api.get<AdminCommissionDetail>(`/admin/commissions/${id}`),
  updateCommission: (id: number, body: Partial<{ rate: number; amount: number; sellerNet: number }>) => api.patch(`/admin/commissions/${id}`, body),
  deleteCommission: (id: number) => api.delete<{ id: number }>(`/admin/commissions/${id}`),
  bulkDeleteCommissions: (ids: number[]) => api.post<{ deleted: number }>("/admin/commissions/bulk-delete", { ids }),
  events: (params: Record<string, string | number | undefined> = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== "") query.set(key, String(value));
    });
    return api.get<Page<AdminEvent>>("/admin/events" + (query.size ? "?" + query : ""));
  },
  getEvent: (id: number) => api.get<AdminEventDetail>(`/admin/events/${id}`),
  updateEvent: (
    id: number,
    body: Partial<{
      name: string;
      status: string;
      category: string | null;
      location: string | null;
      guests: number | null;
      budget: number | null;
      description: string | null;
    }>,
  ) => api.patch(`/admin/events/${id}`, body),
  deleteEvent: (id: number) => api.delete<{ id: number }>(`/admin/events/${id}`),
  bulkDeleteEvents: (ids: number[]) => api.post<{ deleted: number }>("/admin/events/bulk-delete", { ids }),
  reviews: (params: Record<string, string | number | undefined> = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== "") query.set(key, String(value));
    });
    return api.get<Page<AdminReview>>("/admin/reviews" + (query.size ? "?" + query : ""));
  },
  moderateReview: (id: number, status: "PUBLISHED" | "REMOVED") => api.patch(`/admin/reviews/${id}/status`, { status }),
  getReview: (id: number) => api.get<AdminReviewDetail>(`/admin/reviews/${id}`),
  updateReview: (id: number, body: Partial<{ status: "PUBLISHED" | "REMOVED"; comment: string }>) => api.patch(`/admin/reviews/${id}`, body),
  deleteReview: (id: number) => api.delete<{ id: number }>(`/admin/reviews/${id}`),
  bulkDeleteReviews: (ids: number[]) => api.post<{ deleted: number }>("/admin/reviews/bulk-delete", { ids }),
  disputes: (params: Record<string, string | number | undefined> = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== "") query.set(key, String(value));
    });
    return api.get<Page<AdminDispute>>("/admin/disputes" + (query.size ? "?" + query : ""));
  },
  resolveDispute: (id: number, body: { status: "RESOLVED" | "REJECTED"; resolution: string }) =>
    api.patch(`/admin/disputes/${id}`, body),
  getDispute: (id: number) => api.get<AdminDispute>(`/admin/disputes/${id}`),
  deleteDispute: (id: number) => api.delete<{ id: number }>(`/admin/disputes/${id}`),
  bulkDeleteDisputes: (ids: number[]) => api.post<{ deleted: number }>("/admin/disputes/bulk-delete", { ids }),
};

export type PaymentGatewaySettings = {
  demoEnabled: boolean;
  stripeEnabled: boolean;
  jazzcashEnabled: boolean;
  easypaisaEnabled: boolean;
  stripeConnectEnabled: boolean;
  stripeKeysMissing?: boolean;
  stripeKeysInDb?: boolean;
  jazzcashToggle?: boolean;
  easypaisaToggle?: boolean;
  jazzcashNeedsCredentials?: boolean;
  easypaisaNeedsCredentials?: boolean;
  settings: {
    demoEnabled: boolean;
    stripe: {
      enabled: boolean;
      publishableKey: string;
      secretKey: string;
      webhookSecret: string;
      currency: string;
      connectEnabled: boolean;
      configured?: boolean;
    };
    jazzcash: {
      enabled: boolean;
      sandbox: boolean;
      merchantId: string;
      password: string;
      integritySalt: string;
      bankId: string;
      productId: string;
      defaultMobile: string;
      configured?: boolean;
    };
    easypaisa: {
      enabled: boolean;
      sandbox: boolean;
      storeId: string;
      hashKey: string;
      paymentMethod: string;
      defaultMobile: string;
      configured?: boolean;
    };
  };
};

export type AdminBooking = {
  id: number;
  buyer: string;
  seller: string;
  service: string | null;
  event: string | null;
  amount: number;
  commission: number | null;
  commissionExpected: number | null;
  commissionRate: number;
  sellerNet: number | null;
  date: string | null;
  status: string;
  paymentStatus: string;
  createdAt: string;
};

export type AdminPayment = {
  id: number;
  bookingId: number;
  buyer: string;
  seller: string;
  amount: number;
  buyerFee: number;
  method: string;
  status: string;
  createdAt: string;
};

export type AdminCommission = {
  id: number;
  bookingId: number;
  seller: string;
  bookingAmount: number;
  rate: number;
  commission: number;
  sellerNet: number;
  createdAt: string;
};

export type AdminUserDetail = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  city: string | null;
  role: string;
  status: string;
  joined: string;
  businessName: string | null;
  isVerified: boolean | null;
};

export type AdminBookingDetail = {
  id: number;
  buyerId: number;
  sellerId: number;
  listingId: number | null;
  eventId: number | null;
  buyer?: string;
  seller?: string | null;
  service?: string | null;
  event?: string | null;
  amount: number;
  status: string;
  eventDate: string | null;
  note: string | null;
  paymentStatus: string;
  createdAt: string;
};

export type AdminPaymentDetail = {
  id: number;
  bookingId: number;
  buyer?: string;
  seller?: string | null;
  amount: number;
  buyerFee: number;
  method: string;
  status: string;
  createdAt: string;
};

export type AdminCommissionDetail = AdminCommission;

export type AdminUser = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  city: string | null;
  role: string;
  status: string;
  joined: string;
  events: number;
  bookings: number;
  businessName: string | null;
  isVerified: boolean | null;
};

export type AdminEvent = {
  id: number;
  name: string;
  category: string;
  eventDate: string;
  eventTime: string;
  location: string;
  guests: number;
  budget: string | number;
  status: string;
  organizer: string;
  buyerId: number;
  servicesCount: number;
};

export type AdminEventDetail = AdminEvent & { description: string | null };

export type AdminReview = {
  id: number;
  bookingId: number;
  buyer: string;
  seller: string;
  service: string | null;
  rating: number;
  comment: string;
  status: string;
  createdAt: string;
};

export type AdminReviewDetail = AdminReview;

export type AdminDispute = {
  id: number;
  bookingId: number;
  buyer: string;
  seller: string;
  raisedBy: string;
  reason: string;
  status: string;
  resolution: string | null;
  createdAt: string;
};

export type AdminReports = {
  months: number;
  monthly: Array<{ month: string; bookings: number; completedBookings: number; revenue: number; commission: number }>;
  topSellers: Array<{ sellerId: number; name: string; completedBookings: number; revenue: number }>;
  users: { buyers: number; sellers: number; admins: number };
};

export const buyerStatsApi = {
  stats: () =>
    api.get<{
      totalEvents: number;
      upcomingEvents: number;
      pendingRequests: number;
      quotesReceived: number;
      activeBookings: number;
      completedBookings: number;
      totalSpent: number;
    }>("/buyer/stats"),
};
