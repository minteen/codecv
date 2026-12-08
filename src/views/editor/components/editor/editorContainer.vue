<script setup lang="ts">
import { ref, toRef } from 'vue'
import RichEditor from './rich-editor/editor.vue'
import MDEditor from './md-editor/editor.vue'
import { useResumeType, useAvatar } from '../../hook'
import { reactiveWritable, useMoveLayout, injectWritableModeAvatarEvent } from './hook'

const props = defineProps<{ stacked: boolean }>()
const panel = ref<HTMLElement>()
const { resumeType } = useResumeType()
const { width, height, down, move } = useMoveLayout(panel, toRef(props, 'stacked'))

const { setAvatar } = useAvatar(resumeType)
const { writable } = reactiveWritable()

injectWritableModeAvatarEvent(writable, setAvatar)
</script>

<template>
  <div
    ref="panel"
    class="markdown-edit noto-sans-sc"
    :class="{ stacked }"
    :style="{
      '--editor-width': `${width ?? (writable ? 600 : 550)}px`,
      '--editor-height': height === undefined ? '50%' : `${height}px`
    }"
  >
    <RichEditor v-if="writable" />
    <MDEditor v-else />

    <div class="move" aria-hidden="true" @pointerdown.prevent="down" @pointermove="move"></div>
  </div>
</template>

<style lang="scss" scoped>
.markdown-edit {
  flex: 0 0 clamp(min(280px, 35%), var(--editor-width), 75%);
  min-width: 0;
  min-height: 0;
  position: relative;
  font-size: 15px;
  border-radius: 10px;

  &.stacked {
    flex-basis: clamp(min(150px, 35%), var(--editor-height), 75%);
  }
}
.move {
  position: absolute;
  width: 10px;
  height: 100%;
  top: 0;
  right: -10px;
  z-index: 2;
  border-radius: 10px;
  cursor: col-resize;
  touch-action: none;
  display: grid;
  place-items: center;

  &:hover {
    background: var(--theme);
  }

  &::after {
    content: '';
    width: 3px;
    height: 24px;
    border-radius: 3px;
    background: var(--writable-font-color);
    opacity: 0.55;
  }
}
.stacked .move {
  inset: auto 0 -10px;
  width: 100%;
  height: 10px;
  cursor: row-resize;

  &::after {
    width: 24px;
    height: 3px;
  }
}
</style>
