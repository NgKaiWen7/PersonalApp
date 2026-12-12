<script setup lang="ts">
import type { WeeklyAim } from "~/shared/types/aim";
import { getWeekDateRange } from "~/composables/useAims";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import { Textarea } from "~/components/ui/textarea";

const MAX_LENGTH = 200;

const props = defineProps<{
  aim: WeeklyAim;
}>();

const emit = defineEmits<{
  saved: [aim: WeeklyAim];
}>();

const open = ref(false);
const draft = ref(props.aim.aims);
const saving = ref(false);
const saveError = ref("");

const dateRangeLabel = computed(() =>
  getWeekDateRange(props.aim.year, props.aim.weeknum).label,
);

watch(open, (isOpen) => {
  if (isOpen) {
    draft.value = props.aim.aims;
    saveError.value = "";
  }
});

watch(
  () => props.aim.aims,
  (value) => {
    if (!open.value) {
      draft.value = value;
    }
  },
);

async function saveAim() {
  saving.value = true;
  saveError.value = "";

  try {
    const result =
      props.aim.id == null
        ? await $fetch<WeeklyAim[]>("/api/weeklyaim", {
            method: "POST",
            body: {
              weeknum: props.aim.weeknum,
              year: props.aim.year,
              aims: draft.value,
            },
          })
        : await $fetch<WeeklyAim[]>("/api/weeklyaim", {
            method: "PATCH",
            body: {
              id: props.aim.id,
              aims: draft.value,
            },
          });

    const savedAim = result[0] ?? { ...props.aim, aims: draft.value };
    emit("saved", savedAim);
    await refreshNuxtData(`weeklyaim-${props.aim.year}`);
    open.value = false;
  } catch (err: any) {
    saveError.value =
      err?.data?.statusMessage || "Unable to save this weekly aim.";
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogTrigger as-child>
      <slot name="trigger" />
    </DialogTrigger>

    <DialogContent class="sm:max-w-xl">
      <DialogHeader>
        <DialogTitle class="text-primary">
          Week {{ aim.weeknum }} Aim ({{ aim.year }})
        </DialogTitle>
        <DialogDescription>{{ dateRangeLabel }}</DialogDescription>
      </DialogHeader>

      <div class="space-y-2">
        <Textarea
          v-model="draft"
          :maxlength="MAX_LENGTH"
          :placeholder="`Main focus for week ${aim.weeknum}…`"
          class="min-h-40 resize-y"
        />
        <div class="flex items-center justify-between text-xs text-muted-foreground">
          <span class="text-destructive">{{ saveError }}</span>
          <span>{{ draft.length }}/{{ MAX_LENGTH }}</span>
        </div>
      </div>

      <DialogFooter class="gap-2">
        <Button type="button" variant="ghost" :disabled="saving" @click="open = false">
          Cancel
        </Button>
        <Button type="button" :disabled="saving" @click="saveAim">
          {{ saving ? "Saving…" : "Save Aim" }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
