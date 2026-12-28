import { copyFile, mkdir } from 'node:fs/promises'
const images = new URL('./public/images/', import.meta.url)
await mkdir(images, { recursive: true })
await copyFile(new URL('../../../public/images/brand-logo.png', import.meta.url), new URL('brand-logo.png', images))
