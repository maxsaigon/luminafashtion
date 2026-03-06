export type ColorTheme = {
    name: string
    // HSL string values (e.g., "145 63% 49%")
    colors: {
        heroBg: string
        heroFg: string
        col1Bg: string
        col1Fg: string
        col2Bg: string
        col2Fg: string
        col3Bg: string
        col3Fg: string
    }
}

export const themes: ColorTheme[] = [
    {
        name: 'vibrant_spring',
        colors: {
            heroBg: '145 70% 45%', // Vibrant Green
            heroFg: '0 0% 100%',   // White
            col1Bg: '40 95% 55%',  // Warm Yellow/Orange
            col1Fg: '0 0% 100%',   // White
            col2Bg: '210 100% 50%', // Bright Blue
            col2Fg: '0 0% 100%',   // White
            col3Bg: '340 85% 85%', // Soft Pink
            col3Fg: '0 0% 100%',   // White
        },
    },
    {
        name: 'summer_sunset',
        colors: {
            heroBg: '350 80% 60%', // Coral/Red
            heroFg: '0 0% 100%',
            col1Bg: '50 90% 60%',  // Sun Yellow
            col1Fg: '0 0% 100%',
            col2Bg: '190 80% 40%', // Deep Ocean Blue
            col2Fg: '0 0% 100%',
            col3Bg: '280 60% 65%', // Purple
            col3Fg: '0 0% 100%',
        },
    },
    {
        name: 'autumn_spice',
        colors: {
            heroBg: '25 80% 45%',  // Pumpkin Orange
            heroFg: '0 0% 100%',
            col1Bg: '350 60% 40%', // Deep Red
            col1Fg: '0 0% 100%',
            col2Bg: '45 70% 40%',  // Mustard
            col2Fg: '0 0% 100%',
            col3Bg: '120 40% 30%', // Forest Green
            col3Fg: '0 0% 100%',
        },
    },
    {
        name: 'cool_winter',
        colors: {
            heroBg: '220 60% 30%', // Navy
            heroFg: '0 0% 100%',
            col1Bg: '190 50% 70%', // Ice Blue
            col1Fg: '0 0% 100%',
            col2Bg: '260 40% 50%', // Plum
            col2Fg: '0 0% 100%',
            col3Bg: '0 0% 80%',    // Silver/Gray
            col3Fg: '0 0% 15%',    // Dark text for contrast
        },
    },
    {
        name: 'neon_nights',
        colors: {
            heroBg: '280 100% 60%', // Neon Purple
            heroFg: '0 0% 100%',
            col1Bg: '160 100% 45%', // Neon Cyan
            col1Fg: '0 0% 0%',      // Black
            col2Bg: '320 100% 60%', // Hot Pink
            col2Fg: '0 0% 100%',
            col3Bg: '60 100% 50%',  // Neon Yellow
            col3Fg: '0 0% 0%',      // Black
        },
    },
]

export const getRandomTheme = (): ColorTheme => {
    const randomIndex = Math.floor(Math.random() * themes.length)
    return themes[randomIndex]
}
