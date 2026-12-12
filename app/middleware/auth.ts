export default defineNuxtRouteMiddleware(async (to) => {
  const user = useState<{ id: number; username: string } | null>("user", () => null);
  if (user.value) {
    return;
  }

  try {
    const headers = import.meta.server ? useRequestHeaders(["cookie"]) : undefined;
    user.value = await $fetch<{ id: number; username: string }>("/api/auth", { headers });
  } catch {
    user.value = null;
    const redirect =
      to.fullPath && to.fullPath !== "/" && !to.path.startsWith("/login")
        ? { redirect: to.fullPath }
        : undefined;
    return navigateTo({
      path: "/login",
      query: redirect,
    });
  }
});
