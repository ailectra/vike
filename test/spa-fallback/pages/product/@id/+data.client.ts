import type { PageContextClient } from 'vike/types'

export type Data = { name: string }

export async function data(pageContext: PageContextClient): Promise<Data> {
  return { name: `Product ${pageContext.routeParams.id}` }
}
