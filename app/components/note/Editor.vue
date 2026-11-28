<script setup lang="ts">
import { Save, Trash2, View, SquarePenIcon } from "@lucide/vue";
import { Textarea } from "@/components/ui/textarea";
import { Button } from '@/components/ui/button'
import { Input } from "@/components/ui/input";
import { marked } from 'marked';
import DOMPurify from 'dompurify';

// NoteID must place here to allow notes to appear every where
const props = defineProps<{
    noteId: string;
}>();
const emit = defineEmits(['deleteNote'])

interface Note {
    id: string;
    title: string;
    description: string;
    content: string;
}

const isMarkdown = ref(true)
const saved = ref(false);
let saveTimer: ReturnType<typeof setTimeout> | undefined;

const { data: note, pending, error } = await useFetch<Note>(
    `/api/notes/${props.noteId}`
);

const title = ref(note.value?.title ?? "");
const description = ref(note.value?.description ?? "");
const content = ref(note.value?.content ?? "");
const cursorPosition = ref(0);

function handleChange() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNote, 1000);
}

async function saveNote() {
    clearTimeout(saveTimer);
    const response = await fetch(`/api/notes/${props.noteId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            title: title.value,
            description: description.value,
            content: content.value,
        }),
    });

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    saved.value = true;
    setTimeout(() => {
        saved.value = false;
    }, 1000);
}

async function handleDelete() {
    try {
        await $fetch(`/api/notes/${props.noteId}`, {
            method: 'DELETE',
        })
    } catch (error) {
        console.error('Failed to delete note:', error)
    }
    await emit('deleteNote')
}

function toggleView() {
    isMarkdown.value = !isMarkdown.value
}

const renderedHtml = computed(() => {
    const rawHtml = marked.parse(content.value);
    const sanitizedHTML = DOMPurify.sanitize(rawHtml);
    return sanitizedHTML
});

function updateCursorPosition(event: Event) {
    const target = event.target as HTMLTextAreaElement
    cursorPosition.value = target.selectionStart ?? 0
}
async function handlePaste(event: ClipboardEvent) {
    const items = event.clipboardData?.items;
    if (!items) return;

    for (const item of items) {
        if (!item.type.startsWith("image/")) continue;
        event.preventDefault();
        const file = item.getAsFile();
        if (file) {
            console.log("saving..")
            const formData = new FormData();
            formData.append('note_id', props.noteId);
            formData.append('image', file);
            const image_uuid = await $fetch(`/api/image`, {
                method: 'POST', body: formData
            })
            const position = cursorPosition.value;
            const markdown = `\n![](/api/image/${image_uuid})\n`;
            content.value =
                content.value.slice(0, position) +
                markdown +
                content.value.slice(position);
        }
        return;
    }
}
onUnmounted(() => clearTimeout(saveTimer));
</script>

<template>
    <Saved :show="saved" />
    <div class="flex items-center gap-2">
        <Input v-model="title" type="text" class="w-full bg-transparent text-2xl font-bold text-white outline-none"
            placeholder="Note title" @blur="handleChange" />
        <Button variant="ghost" aria-label="Delete note" title="Delete note"
            class="flex size-10 items-center justify-center rounded-lg border border-blue-400/20 bg-blue-400/[0.06] !p-0 text-blue-300 hover:border-blue-400/35 hover:bg-blue-400/[0.12] hover:text-blue-200"
            @click="toggleView">
            <View v-if="isMarkdown" class="size-4" />
            <SquarePenIcon v-else="" class="size-4" />
        </Button>
        <Button aria-label="Save note" title="Save note"
            class="flex size-10 items-center justify-center rounded-lg bg-[radial-gradient(circle_at_center,#f3d77d_0%,#d8b65a_46%,#b78e32_100%)] !p-0 text-[#17140b] shadow-[0_4px_16px_rgba(197,162,74,0.18)] hover:brightness-110"
            @click="saveNote">
            <Save class="size-4" />
        </Button>
        <Button variant="ghost" aria-label="Delete note" title="Delete note"
            class="flex size-10 items-center justify-center rounded-lg border border-red-400/20 bg-red-400/[0.06] !p-0 text-red-300 hover:border-red-400/35 hover:bg-red-400/[0.12] hover:text-red-200"
            @click="handleDelete">
            <Trash2 class="size-4" />
        </Button>
    </div>
    <Textarea v-model="description" rows="2"
        class="mt-1 w-full resize-none bg-transparent text-sm text-slate-400 outline-none" placeholder="Description"
        @blur="handleChange" />
    <ClientOnly>
        <div v-if="isMarkdown" class="markdown-body" v-html="renderedHtml" />
        <Textarea v-else="" v-model="content" ref="editorRef"
            class="min-h-[60vh] w-full resize-none rounded-md bg-slate-950 p-4 text-sm leading-relaxed text-white outline-none"
            placeholder="Start writing..." @click="updateCursorPosition" @select="updateCursorPosition"
            @keyup="updateCursorPosition" @paste="handlePaste" @blur="handleChange" />
    </ClientOnly>
</template>