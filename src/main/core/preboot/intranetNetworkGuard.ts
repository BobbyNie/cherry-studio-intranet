import { app, session } from 'electron'

import { loggerService } from '@logger'
import { isPublicNetworkDisabled } from '@shared/utils/intranet'

import { assertIntranetNetworkAllowed } from './intranetNetworkPolicy'

const logger = loggerService.withContext('IntranetNetworkGuard')

export const INTRANET_NETWORK_URL_PATTERNS = ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*']

let installed = false

export function installIntranetSessionGuard(target: Electron.Session): void {
  if (!isPublicNetworkDisabled()) return
  target.webRequest.onBeforeRequest({ urls: INTRANET_NETWORK_URL_PATTERNS }, (details, callback) => {
    try {
      assertIntranetNetworkAllowed(details.url)
      callback({ cancel: false })
    } catch {
      logger.warn('Blocked network request outside the intranet allowlist')
      callback({ cancel: true })
    }
  })
}

/** Install before any window or main-process Electron network request. */
export function installIntranetNetworkGuard(): void {
  if (installed || !isPublicNetworkDisabled()) return
  installed = true
  const guarded = new WeakSet<Electron.Session>()
  const guard = (target: Electron.Session) => {
    if (guarded.has(target)) return
    guarded.add(target)
    installIntranetSessionGuard(target)
  }
  app.on('session-created', guard)
  app.on('web-contents-created', (_, contents) => guard(contents.session))
  app.on('ready', () => guard(session.defaultSession))
}

let nodeGuardPromise: Promise<void> | undefined

/** Arm Node transports before migration gates or lifecycle services can make requests. */
export async function installIntranetNodeNetworkGuard(): Promise<void> {
  if (!isPublicNetworkDisabled()) return
  nodeGuardPromise ??= import('@main/services/proxy/NodeProxyBackend').then(({ NodeProxyBackend }) =>
    new NodeProxyBackend().configure(undefined, null, [], () => {})
  )
  await nodeGuardPromise
}
