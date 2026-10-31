import { shell } from 'electron'

import { areExternalLinksDisabled } from '@shared/utils/intranet'

export async function openExternal(url: string, options?: Electron.OpenExternalOptions): Promise<void> {
  if (areExternalLinksDisabled()) throw new Error('External links are disabled')
  if (options) await shell.openExternal(url, options)
  else await shell.openExternal(url)
}
