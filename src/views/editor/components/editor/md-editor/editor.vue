<script setup lang="ts">
import { Codemirror } from 'vue-codemirror'
import { markdownLanguage } from '@codemirror/lang-markdown'
import { EditorView } from '@codemirror/view'
import { oneDark } from '@codemirror/theme-one-dark'
import { useResumeType } from '../../../hook'
import useEditorStore from '@/store/modules/editor'

import { useThemeConfig } from '@/common/global'
import MarkdownToolbar from '../toolbar/mdTool.vue'
import './md-editor.scss'

defineProps<{ left: number }>()
const { isDark } = useThemeConfig()
const { resumeType } = useResumeType()
const editorStore = useEditorStore()
const session = editorStore.draftSession
let editorView: EditorView | undefined

function onEditorReady({ view }: { view: EditorView }) {
  editorView = view
}

function insertLineBreak() {
  if (!editorView) return
  editorView.dispatch(editorView.state.replaceSelection('<br>'))
  editorView.focus()
}
</script>

<template>
  <markdown-toolbar
    @toggle-editor-mode="editorStore.setWritableMode"
    @insert-line-break="insertLineBreak"
  />
  <codemirror
    :model-value="editorStore.MDContent"
    :style="{
      height: 'calc(100vh - 40px)',
      borderLeft: isDark ? 'none' : '1px solid #ddd',
      borderBottomLeftRadius: '10px',
      borderBottomRightRadius: '10px',
      minWidth: '550px',
      width: `${left}px`,
      background: '#fff'
    }"
    :autofocus="true"
    :indent-with-tab="true"
    :extensions="
      isDark
        ? [markdownLanguage, EditorView.lineWrapping, oneDark]
        : [markdownLanguage, EditorView.lineWrapping]
    "
    @ready="onEditorReady"
    @change="(nv: string) => editorStore.setMDContent(nv, resumeType, session)"
  />
</template>

<style lang="scss" scoped></style>
