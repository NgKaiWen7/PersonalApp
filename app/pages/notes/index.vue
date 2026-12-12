<script setup lang="ts">
definePageMeta({ middleware: "auth" });
</script>

<template>
  <div class="mx-auto max-w-5xl space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-primary">Notes</h1>
      <p class="mt-0.5 text-sm italic text-muted-foreground">
        “I never wrote things down to remember; I always wrote things down so I could forget.”
      </p>
    </div>
    <NoteList />
  </div>
</template>
