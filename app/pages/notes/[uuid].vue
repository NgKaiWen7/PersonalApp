<script setup lang="ts">
import Editor from "~/components/note/Editor.vue";
import { ArrowLeft } from "@lucide/vue";
import { Button } from "@/components/ui/button";

definePageMeta({ middleware: "auth" });

const route = useRoute();
const noteId = computed(() => String(route.params.uuid ?? ""));
</script>

<template>
  <div class="mx-auto max-w-5xl space-y-4">
    <Button
      variant="outline"
      size="icon-sm"
      aria-label="Back to notes"
      title="Back to notes"
      @click="navigateTo('/notes')"
    >
      <ArrowLeft class="size-4" />
    </Button>
    <Editor :note-id="noteId" @delete-note="navigateTo('/notes')" />
  </div>
</template>
