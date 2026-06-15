<template>
  <div class="space-y-8 animate-fade-in">
    <BookmarkViewModeSection
      v-model:view-mode="viewMode"
    />
    
    <FolderViewModeSection
      v-model:folder-view-mode="folderViewMode"
    />
    
    <BookmarkBehaviorSection
      v-model:open-in-new-tab="openInNewTab"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import BookmarkViewModeSection from '../sections/BookmarkViewModeSection.vue';
import FolderViewModeSection from '../sections/FolderViewModeSection.vue';
import BookmarkBehaviorSection from '../sections/BookmarkBehaviorSection.vue';

const props = defineProps<{
  viewMode: 'grid' | 'tiles' | 'hidden';
  folderViewMode: 'list' | 'grid' | 'tiles';
  openInNewTab: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:viewMode', value: 'grid' | 'tiles' | 'hidden'): void;
  (e: 'update:folderViewMode', value: 'list' | 'grid' | 'tiles'): void;
  (e: 'update:openInNewTab', value: boolean): void;
}>();

const viewMode = ref(props.viewMode);
const folderViewMode = ref(props.folderViewMode);
const openInNewTab = ref(props.openInNewTab);

watch(() => props.viewMode, val => viewMode.value = val);
watch(() => props.folderViewMode, val => folderViewMode.value = val);
watch(() => props.openInNewTab, val => openInNewTab.value = val);

watch(viewMode, val => emit('update:viewMode', val));
watch(folderViewMode, val => emit('update:folderViewMode', val));
watch(openInNewTab, val => emit('update:openInNewTab', val));
</script>