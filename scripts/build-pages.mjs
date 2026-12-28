import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { build } from 'vite'
import { packDeskModels } from './pack-desk-models.mjs'

const routes = ['learning', 'library', 'cases', 'lab', 'journal', 'graph']
const output = new URL('../dist/', import.meta.url)
const home = new URL('index.html', output)

await build({ base: '/beyond-play/' })
await packDeskModels(output)
const index = await readFile(home, 'utf8')
if (!index.includes('/beyond-play/assets/')) throw new Error('The build needs the GitHub Pages asset prefix.')
await Promise.all(routes.map(async route => {
  const directory = new URL(route + '/', output)
  await mkdir(directory, { recursive: true })
  await copyFile(home, new URL('index.html', directory))
}))
await copyFile(home, new URL('404.html', output))
await copyFile(new URL('../LICENSE', import.meta.url), new URL('LICENSE.txt', output))
await writeFile(new URL('.nojekyll', output), '')
