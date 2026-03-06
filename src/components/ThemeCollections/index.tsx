import Link from 'next/link'
import React from 'react'

export const ThemeCollections: React.FC = () => {
    return (
        <section className="w-full animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <div className="grid grid-cols-1 md:grid-cols-3 w-full h-auto min-h-[300px]">
                {/* Col 1 */}
                <Link href="/collections/women" className="group relative flex flex-col items-center justify-center p-8 bg-theme-col-1 text-theme-col-1-foreground transition-all duration-700 overflow-hidden hover:opacity-95">
                    <div className="absolute inset-0 bg-black/5 group-hover:bg-black/0 transition-colors duration-500 z-10 pointer-events-none"></div>
                    <div className="relative z-20 text-center transform transition-transform duration-500 group-hover:scale-105">
                        <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4 drop-shadow-sm uppercase">Woman<br />Collection</h2>
                        <p className="text-sm md:text-base font-medium opacity-90 mb-6 max-w-[200px] mx-auto drop-shadow-sm">
                            Laculis velit dictum ligula elementum diam.
                        </p>
                        <span className="inline-block border-b-2 border-theme-col-1-foreground pb-1 font-semibold uppercase tracking-wider text-sm transition-transform duration-300">
                            Read More
                        </span>
                    </div>
                </Link>

                {/* Col 2 */}
                <Link href="/collections/men" className="group relative flex flex-col items-center justify-center p-8 bg-theme-col-2 text-theme-col-2-foreground transition-all duration-700 overflow-hidden hover:opacity-95">
                    <div className="absolute inset-0 bg-black/5 group-hover:bg-black/0 transition-colors duration-500 z-10 pointer-events-none"></div>
                    <div className="relative z-20 text-center transform transition-transform duration-500 group-hover:scale-105">
                        <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4 drop-shadow-sm uppercase">Man's<br />Collection</h2>
                        <p className="text-sm md:text-base font-medium opacity-90 mb-6 max-w-[200px] mx-auto drop-shadow-sm">
                            Dictumst oddio mrtattis sit a nisi justo.
                        </p>
                        <span className="inline-block border-b-2 border-theme-col-2-foreground pb-1 font-semibold uppercase tracking-wider text-sm transition-transform duration-300">
                            Read More
                        </span>
                    </div>
                </Link>

                {/* Col 3 */}
                <Link href="/collections/kids" className="group relative flex flex-col items-center justify-center p-8 bg-theme-col-3 text-theme-col-3-foreground transition-all duration-700 overflow-hidden hover:opacity-95">
                    <div className="absolute inset-0 bg-black/5 group-hover:bg-black/0 transition-colors duration-500 z-10 pointer-events-none"></div>
                    <div className="relative z-20 text-center transform transition-transform duration-500 group-hover:scale-105">
                        <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4 drop-shadow-sm uppercase">Kid's<br />Collection</h2>
                        <p className="text-sm md:text-base font-medium opacity-90 mb-6 max-w-[200px] mx-auto drop-shadow-sm">
                            A etiam eleifend accum sanmi aliquet.
                        </p>
                        <span className="inline-block border-b-2 border-theme-col-3-foreground pb-1 font-semibold uppercase tracking-wider text-sm transition-transform duration-300">
                            Read More
                        </span>
                    </div>
                </Link>
            </div>
        </section>
    )
}
