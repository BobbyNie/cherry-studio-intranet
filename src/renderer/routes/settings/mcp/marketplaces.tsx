import { createFileRoute, redirect } from '@tanstack/react-router'

import { isMarketplaceDisabled } from '@shared/utils/intranet'

export function redirectToMcpSources() {
  if (isMarketplaceDisabled()) {
    throw redirect({ to: '/app/marketplace/mcp', replace: true })
  }
  throw redirect({ to: '/app/marketplace', search: { mcpView: 'sources' } })
}

export const Route = createFileRoute('/settings/mcp/marketplaces')({ beforeLoad: redirectToMcpSources })
