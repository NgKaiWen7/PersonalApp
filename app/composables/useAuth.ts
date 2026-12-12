export interface AuthUser {
  id: number;
  username: string;
}

export function sanitizeRedirectPath(raw: unknown): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== "string") return "/";
  const trimmed = value.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/login")) {
    return "/";
  }
  return trimmed;
}

export function useAuth() {
  const user = useState<AuthUser | null>("user", () => null);
  const route = useRoute();
  const router = useRouter();

  const redirectTarget = computed(() => sanitizeRedirectPath(route.query.redirect));

  async function fetchSession(): Promise<AuthUser | null> {
    try {
      const headers = import.meta.server ? useRequestHeaders(["cookie"]) : undefined;
      const current = await $fetch<AuthUser>("/api/auth", { headers });
      user.value = current;
      return current;
    } catch {
      user.value = null;
      return null;
    }
  }

  async function login(username: string, password: string) {
    await $fetch("/api/auth", {
      method: "POST",
      body: { username, password },
    });
    await fetchSession();
    await router.replace(redirectTarget.value);
  }

  async function logout() {
    try {
      await $fetch("/api/auth/logout", { method: "POST" });
    } finally {
      user.value = null;
      const currentPath = route.fullPath;
      const loginPath =
        currentPath && currentPath !== "/" && !currentPath.startsWith("/login")
          ? `/login?redirect=${encodeURIComponent(currentPath)}`
          : "/login";
      await router.replace(loginPath);
    }
  }

  return {
    user,
    redirectTarget,
    fetchSession,
    login,
    logout,
  };
}
