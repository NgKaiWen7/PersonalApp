<script setup lang="ts">
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

definePageMeta({ layout: "login" });

const { redirectTarget, fetchSession, login } = useAuth();
const router = useRouter();

const username = ref("");
const password = ref("");
const error = ref("");
const loading = ref(false);
const checkingSession = ref(true);

onMounted(async () => {
  try {
    const session = await fetchSession();
    if (session) {
      await router.replace(redirectTarget.value);
      return;
    }
  } finally {
    checkingSession.value = false;
  }
});

async function handleSubmit() {
  error.value = "";
  loading.value = true;

  try {
    await login(username.value, password.value);
  } catch (err: any) {
    error.value =
      err?.data?.statusMessage ||
      err?.data?.message ||
      "Invalid username or password.";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center px-4 py-8">
    <p v-if="checkingSession" class="text-sm text-muted-foreground">
      Checking session…
    </p>

    <Card v-else class="w-full max-w-md">
      <CardHeader class="space-y-1.5">
        <CardTitle class="text-2xl font-semibold text-primary">
          Sign In
        </CardTitle>
        <CardDescription>
          Enter your credentials to continue{{ redirectTarget !== "/" ? ` to ${redirectTarget}` : "" }}.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form class="space-y-4" @submit.prevent="handleSubmit">
          <Alert v-if="error" variant="destructive">
            <AlertDescription>{{ error }}</AlertDescription>
          </Alert>

          <label class="grid gap-1.5 text-sm font-medium">
            Username
            <Input
              v-model="username"
              type="text"
              placeholder="Username"
              autocomplete="username"
              required
            />
          </label>

          <label class="grid gap-1.5 text-sm font-medium">
            Password
            <Input
              v-model="password"
              type="password"
              placeholder="Password"
              autocomplete="current-password"
              required
            />
          </label>

          <Button type="submit" :disabled="loading" class="w-full font-semibold">
            {{ loading ? "Signing in…" : "Sign In" }}
          </Button>
        </form>
      </CardContent>
    </Card>
  </div>
</template>
