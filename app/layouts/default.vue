<script setup lang="ts">
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarTrigger,
  SidebarRail,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Home, Target, CheckSquare, BookOpen, FileText, LogOut, Layers3 } from "@lucide/vue";

const { logout } = useAuth();
const route = useRoute();

const navigation = [
  { title: "Home", url: "/", icon: Home },
  { title: "Aims", url: "/aims", icon: Target },
  { title: "Daily Plan", url: "/todo", icon: CheckSquare },
  { title: "Readings", url: "/readings", icon: BookOpen },
  { title: "Notes", url: "/notes", icon: FileText },
  { title: "Memory Cards", url: "/memorycard", icon: Layers3 },
];

function isActive(url: string) {
  if (url === "/") return route.path === "/";
  return route.path === url || route.path.startsWith(`${url}/`);
}

async function handleLogout() {
  try {
    await logout();
  } catch (error) {
    console.error("Logout failed:", error);
  }
}
</script>

<template>
  <SidebarProvider>
    <Sidebar collapsible="offcanvas" variant="sidebar">
      <SidebarHeader class="border-b p-4">
        <div class="flex items-center gap-3 rounded-lg bg-card px-3 py-2.5 border">
          <span class="text-xl">🦜</span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-semibold">Personal Knowledge</p>
            <p class="truncate text-xs text-muted-foreground">Second brain</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent class="px-3 py-4">
        <SidebarGroup class="p-0">
          <p class="mb-2 px-3 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Workspace
          </p>
          <SidebarGroupContent>
            <SidebarMenu class="gap-1">
              <SidebarMenuItem v-for="item in navigation" :key="item.url">
                <SidebarMenuButton
                  as-child
                  :is-active="isActive(item.url)"
                  :tooltip="item.title"
                  class="h-10 rounded-lg px-3 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground data-[active=true]:bg-accent data-[active=true]:text-primary"
                >
                  <NuxtLink :to="item.url" class="flex items-center gap-3">
                    <component :is="item.icon" class="size-4" />
                    <span>{{ item.title }}</span>
                  </NuxtLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter class="border-t p-3">
        <Button
          variant="ghost"
          class="w-full justify-start gap-3 text-muted-foreground hover:bg-destructive/15 hover:text-destructive"
          @click="handleLogout"
        >
          <LogOut class="size-4" />
          <span>Log out</span>
        </Button>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>

    <SidebarInset class="min-w-0">
      <header class="sticky top-0 z-40 flex h-14 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur md:px-6">
        <SidebarTrigger class="text-muted-foreground hover:text-primary" />
      </header>

      <main class="min-w-0 flex-1 p-4 md:p-6">
        <slot />
      </main>
    </SidebarInset>
  </SidebarProvider>
</template>
