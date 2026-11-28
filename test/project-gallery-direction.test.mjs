import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import React from 'react'
import ts from 'typescript'

const require = createRequire(import.meta.url)
const source = readFileSync(join(process.cwd(), 'components/voyager/project-gallery.tsx'), 'utf8')
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText
const module = { exports: {} }
new Function('require', 'module', 'exports', compiled)(require, module, module.exports)
const { ProjectGallery } = module.exports

test('the next mobile slide starts to the right of the visible image', () => {
  const html = renderToStaticMarkup(React.createElement(ProjectGallery, { images: ['first.png', 'second.png'], mode: 'slide', active: false }))
  assert.match(html, /transform:translateX\(0%\)/)
  assert.match(html, /transform:translateX\(100%\)/)
  assert.doesNotMatch(html, /transform:translateX\(-100%\)/)
})

test('every web fade image fills the card width at natural ratio from the top', () => {
  const html = renderToStaticMarkup(React.createElement(ProjectGallery, { images: ['first.png', 'second.png', 'third.png'], mode: 'fade', active: false, fitWidth: true }))
  const images = [...html.matchAll(/<img\b[^>]*>/g)].map((match) => match[0])
  assert.equal(images.length, 3)
  for (const image of images) assert.match(image, /top:0;bottom:auto;width:100%;height:auto;object-position:center top/)
})

test('advancing slides moves the old image left as the next image enters from the right', () => {
  const { slideOffset } = module.exports
  assert.equal(slideOffset(0, 0), 0)
  assert.equal(slideOffset(1, 0), 100)
  assert.equal(slideOffset(0, 1), -100)
  assert.equal(slideOffset(1, 1), 0)
})
