<script setup lang="ts">
import type { WeeklyAim } from "~/shared/types/aim";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import { Textarea } from "~/components/ui/textarea";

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
    let savedAim: WeeklyAim;

    if (props.aim.id == null) {
      const result = await $fetch<{ id: number }[]>("/api/weeklyaim", {
        method: "POST",
        body: {
          weeknum: props.aim.weeknum,
          year: props.aim.year,
          aims: draft.value,
        },
      });

      savedAim = {
        ...props.aim,
        id: result[0]?.id,
        aims: draft.value,
      };
    } else {
      const result = await $fetch<WeeklyAim[]>("/api/weeklyaim", {
        method: "PATCH",
        body: {
          id: props.aim.id,
          aims: draft.value,
        },
      });

      savedAim = result[0] ?? { ...props.aim, aims: draft.value };
    }

    emit("saved", savedAim);
    open.value = false;
  } catch {
    saveError.value = "Unable to save this weekly aim. Please try again.";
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

    <DialogContent
      class="max-h-[90dvh] overflow-y-auto border-stone-800 bg-stone-900 text-stone-100 sm:max-w-3xl sm:p-8"
    >
      <DialogHeader>
        <DialogTitle>Week {{ aim.weeknum }} aim</DialogTitle>
      </DialogHeader>

      <div class="space-y-2">
        <Textarea
          :id="`edit-week-${aim.year}-${aim.weeknum}`"
          v-model="draft"
          :placeholder="`Aim for week ${aim.weeknum}`"
          class="min-h-48 resize-y border-stone-700 bg-stone-950 text-stone-100 placeholder:text-stone-600 focus-visible:ring-amber-400 sm:min-h-64"
        />
        <p v-if="saveError" class="text-sm text-red-300">
          {{ saveError }}
        </p>
      </div>

      <DialogFooter>
        <Button
          type="button"
          class="bg-amber-400 px-5 text-sm font-semibold text-neutral-950 hover:bg-amber-300"
          :disabled="saving"
          @click="saveAim"
        >
          {{ saving ? "Saving…" : "Done" }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
