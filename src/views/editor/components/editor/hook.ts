import useEditorStore from '@/store/modules/editor'
import { Ref, computed, nextTick, ref, watchEffect } from 'vue'
import { linkFlag, selectIcon } from './toolbar/hook'
import { clickedTarget } from '../../hook'
import { setClickedLinkText, setClickedLinkURL } from './toolbar/components/linkInput/hook'
import { getPickerFile } from '@/utils/uploader'
import { queryDOM } from '@/utils'

export function reactiveWritable() {
  const editorStore = useEditorStore()
  const writable = computed(() => editorStore.writable)
  return {
    writable
  }
}

export function useMoveLayout(panel: Ref<HTMLElement | undefined>, stacked: Ref<boolean>) {
  const width = ref<number>()
  const height = ref<number>()
  let grabOffset = 0

  function down(event: PointerEvent) {
    if (event.button !== 0) return
    const divider = event.currentTarget as HTMLElement
    const { left, top } = divider.getBoundingClientRect()
    grabOffset = stacked.value ? event.clientY - top : event.clientX - left
    divider.setPointerCapture(event.pointerId)
  }

  function move(event: PointerEvent) {
    const divider = event.currentTarget as HTMLElement
    if (!divider.hasPointerCapture(event.pointerId) || !panel.value) return
    const { left, top } = panel.value.getBoundingClientRect()
    if (stacked.value) height.value = event.clientY - top - grabOffset
    else width.value = event.clientX - left - grabOffset
  }

  return { width, height, down, move }
}

export function injectWritableModeAvatarEvent(
  writable: Ref<boolean>,
  setAvatar: (path: string) => void
) {
  watchEffect(() => {
    if (!writable.value) return
    nextTick(() => {
      const node = queryDOM('.writable-edit-mode') as HTMLElement
      setTimeout(() => {
        const avatar = node.querySelector('img[alt*="个人头像"]')
        if (avatar) {
          avatar.addEventListener('click', async function () {
            const file = await getPickerFile({
              multiple: false,
              accept: 'image/png, image/jpeg,image/jpg, '
            })
            const reader = new FileReader()
            reader.readAsDataURL(file) // 暂时使用base64方案
            reader.onload = function (event) {
              setAvatar(event.target?.result as string)
            }
          })
        }

        injectWritableModeClickedReplace(node)
      })
    })
  })
}

export function injectWritableModeClickedReplace(parentNode: HTMLElement) {
  parentNode.addEventListener('click', (event: Event) => {
    const target = event.target as HTMLElement,
      className = target.className,
      tagName = target.tagName.toLocaleLowerCase()
    if (className.includes('iconfont')) {
      selectIcon.value = !selectIcon.value
      clickedTarget.value = target
    } else if (tagName === 'a') {
      linkFlag.value = !linkFlag.value
      setClickedLinkText(target)
      setClickedLinkURL(target)
      clickedTarget.value = target
    }
  })
}
