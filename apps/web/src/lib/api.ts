import axios from "axios";

const api = axios.create({ baseURL: "/api", withCredentials: true });

export type Profile = {
  id: string;
  email: string;
  role: "CUSTOMER" | "ADMIN";
};

export type Credentials = { email: string; password: string };

export type ProductInput = {
  name: string;
  description: string;
  priceMinor: number;
  imageUrl: string | null;
};

export type Product = ProductInput & { id: string };
export type AuthMode = "sign-in" | "sign-up" | "init";

export function isUnauthorized(error: unknown) {
  return axios.isAxiosError(error) && error.response?.status === 401;
}

export function errorMessage(error: unknown) {
  if (axios.isAxiosError<{ message?: string | string[] }>(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string") return message;
    if (Array.isArray(message)) return message.join(" ");
  }
  return "Не удалось выполнить запрос. Попробуйте ещё раз.";
}

export const accountApi = {
  async profile(signal: AbortSignal) {
    try {
      return (await api.get<Profile>("/me", { signal })).data;
    } catch (error) {
      if (isUnauthorized(error)) return null;
      throw error;
    }
  },
  async authenticate(mode: AuthMode, credentials: Credentials) {
    if (mode === "init") await api.post<Profile>("/init", credentials);
    const path = mode === "sign-up" ? "/auth/sign-up" : "/auth/sign-in";
    return (await api.post<Profile>(path, credentials)).data;
  },
  async signOut() {
    try {
      await api.post("/auth/sign-out");
    } catch (error) {
      if (!isUnauthorized(error)) throw error;
    }
  },
};

export const productsApi = {
  async list(signal: AbortSignal) {
    return (await api.get<Product[]>("/products", { signal })).data;
  },
  async get(id: string, signal: AbortSignal) {
    return (
      await api.get<Product>(`/products/${encodeURIComponent(id)}`, { signal })
    ).data;
  },
  async save(product: ProductInput, id?: string) {
    if (id)
      return (
        await api.patch<Product>(`/products/${encodeURIComponent(id)}`, product)
      ).data;
    return (await api.post<Product>("/products", product)).data;
  },
  async remove(id: string) {
    await api.delete(`/products/${encodeURIComponent(id)}`);
  },
};
