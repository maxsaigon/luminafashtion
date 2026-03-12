import type { GlobalConfig } from 'payload'
import { adminOnly } from '@/access/adminOnly'

export const ThemeSettings: GlobalConfig = {
  slug: 'theme-settings',
  access: {
    read: () => true,
    update: adminOnly,
  },
  admin: {
    group: 'Settings',
  },
  fields: [
    {
      name: 'enableAutoColor',
      type: 'checkbox',
      label: 'Bật cơ chế tự động đổi màu (Auto Color Rotation)',
      defaultValue: false,
    },
    {
      name: 'changeMode',
      type: 'radio',
      label: 'Cơ chế tự động',
      options: [
        { label: 'Ngẫu nhiên theo Session (Mỗi lần truy cập)', value: 'random_session' },
        { label: 'Theo Mùa (Xuân, Hạ, Thu, Đông)', value: 'seasonal' },
      ],
      defaultValue: 'random_session',
      admin: {
        condition: (data) => Boolean(data?.enableAutoColor),
      },
    },
    {
      name: 'defaultColor',
      type: 'text',
      label: 'Màu sắc mặc định (Hex)',
      defaultValue: '#00b853',
      admin: {
        condition: (data) => !data?.enableAutoColor,
      },
    },
    {
      name: 'trendPalettes',
      type: 'array',
      label: 'Bảng màu ngẫu nhiên (Trending Palettes)',
      admin: {
        condition: (data) => Boolean(data?.enableAutoColor) && data?.changeMode === 'random_session',
      },
      defaultValue: [
        { name: 'Peach Fuzz (Pantone 2024)', color: '#ffbe98' },
        { name: 'Viva Magenta (Pantone 2023)', color: '#bb2649' },
        { name: 'Quiet Luxury Sage', color: '#9DC183' },
        { name: 'Neon Cyberpunk Green', color: '#00ff00' },
        { name: 'Classic Blue', color: '#0F4C81' },
      ],
      fields: [
        { name: 'name', type: 'text', label: 'Tên bảng màu' },
        { name: 'color', type: 'text', label: 'Mã màu Primary (Hex Code)', required: true },
      ],
    },
    {
      name: 'seasonalPalettes',
      type: 'group',
      label: 'Bảng màu theo mùa (Seasonal Palettes)',
      admin: {
        condition: (data) => Boolean(data?.enableAutoColor) && data?.changeMode === 'seasonal',
      },
      fields: [
        {
          name: 'springColors',
          type: 'array',
          label: 'Mùa Xuân (Spring - Pastel, Mint, Peach)',
          defaultValue: [
            { name: 'Pastel Mint', color: '#B5EAD7' },
            { name: 'Soft Peach', color: '#FFDAC1' },
            { name: 'Lavender', color: '#C7CEEA' },
          ],
          fields: [
            { name: 'name', type: 'text', label: 'Tên màu' },
            { name: 'color', type: 'text', required: true, label: 'Mã màu (Hex)' }
          ],
        },
        {
          name: 'summerColors',
          type: 'array',
          label: 'Mùa Hè (Summer - Vibrant, Coral, Turquoise)',
          defaultValue: [
            { name: 'Coral Pink', color: '#FF6F69' },
            { name: 'Turquoise', color: '#40E0D0' },
            { name: 'Lemon Yellow', color: '#FFFACD' },
          ],
          fields: [
            { name: 'name', type: 'text', label: 'Tên màu' },
            { name: 'color', type: 'text', required: true, label: 'Mã màu (Hex)' }
          ],
        },
        {
          name: 'autumnColors',
          type: 'array',
          label: 'Mùa Thu (Autumn - Warm, Terracotta)',
          defaultValue: [
            { name: 'Terracotta', color: '#E2725B' },
            { name: 'Mustard', color: '#FFDB58' },
            { name: 'Olive Green', color: '#556B2F' },
          ],
          fields: [
            { name: 'name', type: 'text', label: 'Tên màu' },
            { name: 'color', type: 'text', required: true, label: 'Mã màu (Hex)' }
          ],
        },
        {
          name: 'winterColors',
          type: 'array',
          label: 'Mùa Đông (Winter - Cool, Navy, Icy)',
          defaultValue: [
            { name: 'Navy Blue', color: '#000080' },
            { name: 'Burgundy', color: '#800020' },
            { name: 'Icy Blue', color: '#A1CAF1' },
          ],
          fields: [
            { name: 'name', type: 'text', label: 'Tên màu' },
            { name: 'color', type: 'text', required: true, label: 'Mã màu (Hex)' }
          ],
        },
      ],
    },
  ],
}
