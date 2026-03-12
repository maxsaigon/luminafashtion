'use client'

import { useEffect } from 'react'

import { ThemeSetting } from '@/payload-types'

export const ThemeColorListener = ({ settings }: { settings: ThemeSetting }) => {
  useEffect(() => {
    if (!settings) return

    let selectedColor = settings.defaultColor || '#00b853'

    if (settings.enableAutoColor) {
      if (settings.changeMode === 'random_session') {
        const palettes = settings.trendPalettes
        if (palettes && palettes.length > 0) {
          const sessionColor = sessionStorage.getItem('lumina_session_color')
          if (sessionColor && palettes.some(p => p.color === sessionColor)) {
             selectedColor = sessionColor
          } else {
            const randomColor = palettes[Math.floor(Math.random() * palettes.length)].color
            sessionStorage.setItem('lumina_session_color', randomColor)
            selectedColor = randomColor
          }
        }
      } else if (settings.changeMode === 'seasonal') {
        const month = new Date().getMonth() // 0-11
        let activePalettes = []

        if (month >= 2 && month <= 4) { // Mar-May (Spring)
          activePalettes = settings.seasonalPalettes?.springColors || []
        } else if (month >= 5 && month <= 7) { // Jun-Aug (Summer)
          activePalettes = settings.seasonalPalettes?.summerColors || []
        } else if (month >= 8 && month <= 10) { // Sep-Nov (Autumn)
          activePalettes = settings.seasonalPalettes?.autumnColors || []
        } else { // Dec-Feb (Winter)
          activePalettes = settings.seasonalPalettes?.winterColors || []
        }

        if (activePalettes && activePalettes.length > 0) {
          selectedColor = activePalettes[Math.floor(Math.random() * activePalettes.length)].color
        }
      }
    }

    if (selectedColor) {
      document.documentElement.style.setProperty('--primary', selectedColor)
      document.documentElement.style.setProperty('--ring', selectedColor)
      document.documentElement.style.setProperty('--sidebar-primary', selectedColor)
      document.documentElement.style.setProperty('--sidebar-ring', selectedColor)
    }
  }, [settings])

  return null
}
