import { getCachedGlobal } from '@/utilities/getGlobals'
import type { Navigation, StoreSetting } from '@/payload-types'

import './index.css'
import { HeaderClient } from './index.client'

export async function Header() {
  const navigation: Navigation = await getCachedGlobal('navigation', 1)()
  const settings: StoreSetting = await getCachedGlobal('store-settings', 1)()

  return <HeaderClient navigation={navigation} settings={settings} />
}
