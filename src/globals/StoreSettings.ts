import type { GlobalConfig } from 'payload'
import { adminOnly } from '@/access/adminOnly'

export const StoreSettings: GlobalConfig = {
  slug: 'store-settings',
  access: {
    read: () => true,
    update: adminOnly,
  },
  admin: {
    group: 'Settings',
  },
  fields: [
    {
      name: 'storeName',
      type: 'text',
      required: true,
      defaultValue: 'Lumina Fashion',
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'contactEmail',
      type: 'text',
    },
    {
      name: 'contactPhone',
      type: 'text',
    },
    {
      name: 'socialLinks',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'platform',
              type: 'text',
              admin: { width: '50%' },
            },
            {
              name: 'url',
              type: 'text',
              admin: { width: '50%' },
            },
          ]
        }
      ]
    }
  ]
}
