<script setup lang="ts">
import { Upload } from "@lucide/vue";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { BookStatus } from "~/shared/types/book";
import { BookCategories } from "~/composables/BookCategories";
import type { UploadBookPayload } from "~/composables/useReadings";

const props = defineProps<{
  uploading?: boolean;
  errorMessage?: string;
}>();

const emit = defineEmits<{
  upload: [payload: UploadBookPayload, done: () => void];
}>();

const open = ref(false);
const presetCategories = BookCategories();

const title = ref("");
const status = ref<BookStatus>("Want to Read");
const selectedCategories = ref<string[]>([]);
const customCategoryInput = ref("");
const description = ref("");
const selectedFile = ref<File | null>(null);

function resetForm() {
  title.value = "";
  status.value = "Want to Read";
  selectedCategories.value = [];
  customCategoryInput.value = "";
  description.value = "";
  selectedFile.value = null;
}

function onFileChange(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0] ?? null;
  selectedFile.value = file;
  if (file && !title.value.trim()) {
    title.value = file.name.replace(/\.pdf$/i, "");
  }
}

function addPresetCategory(cat: string) {
  if (cat && !selectedCategories.value.includes(cat)) {
    selectedCategories.value.push(cat);
  }
}

function addCustomCategory() {
  const parts = customCategoryInput.value
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);
  for (const part of parts) {
    if (!selectedCategories.value.includes(part)) {
      selectedCategories.value.push(part);
    }
  }
  customCategoryInput.value = "";
}

function removeCategory(cat: string) {
  selectedCategories.value = selectedCategories.value.filter((c) => c !== cat);
}

function handleSubmit() {
  if (!title.value.trim()) return;
  if (customCategoryInput.value.trim()) addCustomCategory();
  emit(
    "upload",
    {
      title: title.value.trim(),
      category: selectedCategories.value,
      status: status.value,
      last_read: null,
      description: description.value,
      file: selectedFile.value,
    },
    () => {
      resetForm();
      open.value = false;
    },
  );
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogTrigger as-child>
      <Button>
        <Upload class="size-4" />
        Upload Book
      </Button>
    </DialogTrigger>

    <DialogContent class="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
      <DialogHeader>
        <DialogTitle class="text-primary">Upload Book</DialogTitle>
        <DialogDescription>
          Add a PDF book and its metadata to your reading library.
        </DialogDescription>
      </DialogHeader>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <label class="grid gap-1.5 text-sm font-medium">
          PDF File
          <Input type="file" accept="application/pdf,.pdf" required @change="onFileChange" />
        </label>

        <label class="grid gap-1.5 text-sm font-medium">
          Title
          <Input v-model="title" required placeholder="Book title" />
        </label>

        <div class="grid gap-1.5 text-sm font-medium">
          <span>Status</span>
          <Select v-model="status">
            <SelectTrigger class="w-full">
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Want to Read">Want to Read</SelectItem>
              <SelectItem value="Reading">Reading</SelectItem>
              <SelectItem value="Finished">Finished</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div class="grid gap-2 text-sm font-medium">
          <span>Categories</span>
          <div v-if="selectedCategories.length" class="flex flex-wrap gap-1.5">
            <span
              v-for="cat in selectedCategories"
              :key="cat"
              class="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-0.5 text-xs text-primary"
            >
              {{ cat }}
              <button
                type="button"
                class="text-muted-foreground hover:text-foreground"
                @click="removeCategory(cat)"
              >
                ×
              </button>
            </span>
          </div>

          <div class="grid gap-2 sm:grid-cols-2">
            <Select @update:model-value="(val) => addPresetCategory(String(val))">
              <SelectTrigger class="w-full">
                <SelectValue placeholder="Pick category…" />
              </SelectTrigger>
              <SelectContent class="max-h-60">
                <SelectItem v-for="cat in presetCategories" :key="cat" :value="cat">
                  {{ cat }}
                </SelectItem>
              </SelectContent>
            </Select>

            <div class="flex gap-2">
              <Input
                v-model="customCategoryInput"
                placeholder="Custom category…"
                @keydown.enter.prevent="addCustomCategory"
              />
              <Button type="button" variant="outline" @click="addCustomCategory">
                Add
              </Button>
            </div>
          </div>
        </div>

        <label class="grid gap-1.5 text-sm font-medium">
          Description
          <Textarea v-model="description" rows="3" placeholder="Optional summary…" />
        </label>

        <p v-if="props.errorMessage" class="text-sm text-destructive">
          {{ props.errorMessage }}
        </p>

        <div class="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" :disabled="uploading" @click="open = false">
            Cancel
          </Button>
          <Button type="submit" :disabled="uploading || !title.trim()">
            {{ uploading ? "Uploading…" : "Save Book" }}
          </Button>
        </div>
      </form>
    </DialogContent>
  </Dialog>
</template>
