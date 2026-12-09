import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { build } from 'esbuild'

test('stripMarkdownComments removes comment lines and HTML comments without touching code blocks', async t => {
  const root = await mkdtemp(join(tmpdir(), 'codecv-comments-'))
  const output = join(root, 'moduleCombine.mjs')
  t.after(async () => {
    await rm(root, { recursive: true, force: true })
  })

  await build({
    entryPoints: [resolve('src/utils/moduleCombine.ts')],
    outfile: output,
    bundle: true,
    platform: 'node',
    format: 'esm'
  })

  const { stripMarkdownComments } = await import(output)

  const input = [
    '## 个人优势',
    '// 单行注释',
    '  // 带缩进的单行注释',
    '- 熟悉 TypeScript',
    '<!-- 整行 HTML 注释 -->',
    '- 熟悉 Vue 3 <!-- 行内注释 -->',
    '<!--',
    '多行注释第 1 行',
    '多行注释第 2 行',
    '-->',
    '保留 `<!-- 行内代码里的注释 -->` 和 https://example.com',
    '```ts',
    '// 代码块内的注释应保留',
    "const tag = '<!-- 代码块内的 HTML 注释应保留 -->'",
    '```',
    '- 结尾条目'
  ].join('\n')

  const expected = [
    '## 个人优势',
    '- 熟悉 TypeScript',
    '- 熟悉 Vue 3 ',
    '保留 `<!-- 行内代码里的注释 -->` 和 https://example.com',
    '```ts',
    '// 代码块内的注释应保留',
    "const tag = '<!-- 代码块内的 HTML 注释应保留 -->'",
    '```',
    '- 结尾条目'
  ].join('\n')

  assert.equal(stripMarkdownComments(input), expected)
})
