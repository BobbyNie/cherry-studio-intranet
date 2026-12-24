import { createFileRoute, redirect } from '@tanstack/react-router'

import { ExtensionsSourcesPage } from '@renderer/pages/extensions/ExtensionsSourcesPage'
import { isMarketplaceDisabled } from '@shared/utils/intranet'

export const Route = createFileRoute('/app/marketplace/sources')({
  beforeLoad: () => {
    if (isMarketplaceDisabled()) {
      throw redirect({ to: '/app/marketplace/mcp', replace: true })
    }
  },
  component: ExtensionsSourcesPage
})
