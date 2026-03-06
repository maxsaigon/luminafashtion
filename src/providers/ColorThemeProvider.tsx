'use client'

import { getRandomTheme } from '@/config/colors'
import React, { useEffect, useState } from 'react'

export const ColorThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [themeName, setThemeName] = useState<string | null>(null)

    useEffect(() => {
        // Select a random theme and apply it the root element
        const randomTheme = getRandomTheme()
        setThemeName(randomTheme.name)

        const root = document.documentElement

        // Inject CSS variables
        root.style.setProperty('--theme-hero-bg', randomTheme.colors.heroBg)
        root.style.setProperty('--theme-hero-fg', randomTheme.colors.heroFg)
        root.style.setProperty('--theme-col-1-bg', randomTheme.colors.col1Bg)
        root.style.setProperty('--theme-col-1-fg', randomTheme.colors.col1Fg)
        root.style.setProperty('--theme-col-2-bg', randomTheme.colors.col2Bg)
        root.style.setProperty('--theme-col-2-fg', randomTheme.colors.col2Fg)
        root.style.setProperty('--theme-col-3-bg', randomTheme.colors.col3Bg)
        root.style.setProperty('--theme-col-3-fg', randomTheme.colors.col3Fg)

        console.log(`[ColorTheme] Applied random theme: ${randomTheme.name}`)
    }, [])

    return <>{children}</>
}
