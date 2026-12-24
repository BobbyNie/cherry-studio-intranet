import { createFileRoute, redirect } from '@tanstack/react-router'
import * as z from 'zod'

import MarketplacePage from '@renderer/pages/marketplace/MarketplacePage'
import { isMarketplaceDisabled } from '@shared/utils/intranet'

export const Route = createFileRoute('/app/marketplace/')({
  validateSearch: z.object({
    mcpView: z.enum(['curated', 'sources']).optional(),
    mcpProvider: z.enum(['bailian', 'modelscope']).optional(),
    source: z.string().optional(),
    type: z.enum(['all', 'skill', 'agent', 'mcp']).optional()
  }),
  beforeLoad: () => {
    if (isMarketplaceDisabled()) {
      throw redirect({ to: '/app/marketplace/mcp', replace: true })
    }
  },
  component: MarketplacePage
})
