<script setup lang="ts">
import { marked } from "marked";
import DOMPurify from "isomorphic-dompurify";
import { CardHeader, CardContent, Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const props = defineProps<{
  title: string | null;
  content: string;
  imagePath: string | null;
}>();

const open = ref(false);

const renderedContent = computed(() =>
  DOMPurify.sanitize(marked.parse(props.content) as string),
);
</script>

<template>
  <Dialog v-model:open="open">
    <DialogTrigger as-child>
      <Card class="cursor-pointer gap-3 overflow-hidden py-3 transition-colors hover:border-primary/50">
        <CardContent v-if="imagePath" class="px-3">
          <div class="flex h-60 items-center justify-center overflow-hidden rounded-lg bg-background">
            <img :src="imagePath" :alt="title ?? ''" class="h-full w-full object-contain" loading="lazy" />
          </div>
        </CardContent>

        <CardHeader class="px-4 py-0">
          <h3 v-if="title" class="text-base font-semibold text-primary">{{ title }}</h3>
          <p class="line-clamp-2 text-sm text-muted-foreground">{{ content }}</p>
        </CardHeader>
      </Card>
    </DialogTrigger>

    <DialogContent class="!h-[90vh] !w-[95vw] !max-w-6xl flex flex-col overflow-hidden p-6">
      <DialogHeader class="shrink-0 pr-8">
        <DialogTitle class="text-xl font-semibold text-primary">
          {{ title || "Memory Card" }}
        </DialogTitle>
      </DialogHeader>

      <div class="min-h-0 flex-1 overflow-y-auto">
        <div class="flow-root">
          <div v-if="imagePath" class="float-left mb-4 mr-6 min-w-[220px] rounded-lg border bg-background p-2">
            <img :src="imagePath" :alt="title ?? ''" class="max-h-[60vh] w-full object-contain" loading="lazy" />
          </div>

          <div class="markdown-body" v-html="renderedContent" />
        </div>
      </div>
    </DialogContent>
  </Dialog>
</template>
