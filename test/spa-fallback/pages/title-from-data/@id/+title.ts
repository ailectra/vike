import type { PageContext } from 'vike/types'

// TEST: fails to render without data
export const title = (pageContext: PageContext) => (pageContext.data as { name: string }).name
