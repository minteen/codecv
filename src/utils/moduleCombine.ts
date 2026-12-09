import { markdownToHTML } from 'markdown-transform-html'

/**
 * Strip single-line (`// ...`) and HTML (`<!-- ... -->`) comments from markdown
 * before rendering, while preserving fenced code blocks and inline code spans.
 */
export function stripMarkdownComments(markdown: string): string {
  const lines = markdown.split(/\r?\n/)
  const output: string[] = []
  let fenceChar: string | null = null
  let fenceLength = 0
  let inHtmlComment = false

  for (const line of lines) {
    const trimmedStart = line.trimStart()

    if (!inHtmlComment) {
      const fenceMatch = trimmedStart.match(/^(`{3,}|~{3,})/)
      if (fenceMatch) {
        const marker = fenceMatch[1]
        if (!fenceChar) {
          fenceChar = marker[0]
          fenceLength = marker.length
          output.push(line)
          continue
        }
        if (
          marker[0] === fenceChar &&
          marker.length >= fenceLength &&
          trimmedStart.slice(marker.length).trim() === ''
        ) {
          fenceChar = null
          fenceLength = 0
        }
        output.push(line)
        continue
      }
    }

    if (fenceChar) {
      output.push(line)
      continue
    }

    if (!inHtmlComment && trimmedStart.startsWith('//')) {
      continue
    }

    let cleaned = ''
    let i = 0
    let hadHtmlComment = inHtmlComment
    while (i < line.length) {
      if (inHtmlComment) {
        const closeIndex = line.indexOf('-->', i)
        if (closeIndex === -1) {
          i = line.length
          break
        }
        inHtmlComment = false
        i = closeIndex + 3
        continue
      }

      if (line[i] === '`') {
        let tickCount = 1
        while (i + tickCount < line.length && line[i + tickCount] === '`') {
          tickCount++
        }
        const fence = '`'.repeat(tickCount)
        const closeTick = line.indexOf(fence, i + tickCount)
        if (closeTick !== -1) {
          cleaned += line.slice(i, closeTick + tickCount)
          i = closeTick + tickCount
          continue
        }
      }

      if (line.startsWith('<!--', i)) {
        hadHtmlComment = true
        const closeIndex = line.indexOf('-->', i + 4)
        if (closeIndex === -1) {
          inHtmlComment = true
          break
        }
        i = closeIndex + 3
        continue
      }

      cleaned += line[i]
      i++
    }

    if (hadHtmlComment && cleaned.trim() === '') {
      continue
    }
    output.push(cleaned)
  }

  return output.join('\n')
}

function renderLineBreaks(container: HTMLElement) {
  // Markdown escapes raw HTML. Convert the supported marker only in rendered text.
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      return node.nodeValue?.includes('<br>') && !node.parentElement?.closest('code, pre')
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_SKIP
    }
  })
  const textNodes: Text[] = []
  while (walker.nextNode()) textNodes.push(walker.currentNode as Text)

  for (const node of textNodes) {
    const parts = node.data.split('<br>')
    node.data = parts.pop() ?? ''
    for (const part of parts) node.before(part, document.createElement('br'))
  }
}

// 简历模块拆分 将每个子模块内容进行整合
function moduleCombine(DOMStr: string) {
  const fragment = document.createElement('div')
  fragment.innerHTML = DOMStr
  renderLineBreaks(fragment)
  const hasMainLayout = fragment.querySelector('.main-layout')
  const searchStart = hasMainLayout || fragment
  const nodes = Array.from(searchStart.childNodes) as HTMLElement[]
  let container = null,
    // eslint-disable-next-line prefer-const
    result = document.createElement('div')

  for (const node of nodes) {
    if (node.nodeType === Node.TEXT_NODE) continue
    if (node.tagName.toLocaleLowerCase() === 'h2') {
      if (container) {
        result.appendChild(container)
      }
      container = document.createElement('div')
      container.className = 'resume-module'
      container.appendChild(node)
    } else {
      container ? container.appendChild(node) : result.appendChild(node)
    }
  }
  // 最后的也添加
  container && result.appendChild(container)
  if (hasMainLayout) {
    searchStart.parentNode?.replaceChild(result, searchStart)
    result.className = 'main-layout'
    result = fragment
  }
  return result
}

export function convertDOM(DOMStr: string) {
  return moduleCombine(markdownToHTML(stripMarkdownComments(DOMStr)))
}
