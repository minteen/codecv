<script setup lang="ts">
import { useToggleEditorMode } from './hook'
import { checkMouseSelect } from '../toolbar/hook'
import { useResumeType } from '../../../hook'
import RichToolbar from '../toolbar/richTool.vue'
import './writable.scss'

const { resumeType } = useResumeType()
const { DOMTree, ObserverContent, editorStore } = useToggleEditorMode(resumeType.value)
</script>

<template>
  <rich-toolbar
    @toggle-editor-mode="editorStore.setWritableMode"
    @content-change="ObserverContent"
  />
  <div class="writable-editor" :data-resume-scope="editorStore.appearanceScope">
    <div
      ref="DOMTree"
      @click="checkMouseSelect"
      @input="ObserverContent"
      class="writable-edit-mode"
      contenteditable
      spellcheck="false"
    ></div>
  </div>
</template>

<style lang="scss" scoped>
.writable-editor {
  height: calc(100% - 40px);
}
.writable-edit-mode {
  height: 100%;
  padding: 0 20px 20px;
  overflow-y: auto;
  border-bottom-left-radius: 10px;
  border-bottom-right-radius: 10px;
  margin: 0 auto;

  &:focus {
    outline: none;
  }

  &::-webkit-scrollbar {
    display: none;
  }
}
</style>
