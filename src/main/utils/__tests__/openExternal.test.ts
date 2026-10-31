import { shell } from 'electron'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { openExternal } from '../openExternal'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.mocked(shell.openExternal).mockClear()
})

describe('external link dispatch', () => {
  it.each(['https://auth.example/login', 'vscode://file/tmp/code.ts', 'ms-settings:speech'])(
    'blocks %s when external links are disabled, independently of the network flag',
    async (url) => {
      vi.stubEnv('CHERRY_DISABLE_EXTERNAL_LINKS', 'true')
      vi.stubEnv('CHERRY_DISABLE_PUBLIC_NETWORK', 'false')
      await expect(openExternal(url)).rejects.toThrow('External links are disabled')
      expect(shell.openExternal).not.toHaveBeenCalled()
    }
  )

  it('preserves native dispatch and options when the restriction is disabled', async () => {
    vi.stubEnv('CHERRY_DISABLE_EXTERNAL_LINKS', 'false')
    await openExternal('https://auth.example/login', { activate: false })
    expect(shell.openExternal).toHaveBeenCalledWith('https://auth.example/login', { activate: false })
  })
})
