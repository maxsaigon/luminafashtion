import { CMSLink } from '@/components/Link'
import { RichText } from '@/components/RichText'
import type { Page } from '@/payload-types'
import React from 'react'

export const PremiumHero: React.FC<Page['hero']> = ({ links, richText }) => {
    return (
        <section className="relative w-full bg-primary text-primary-foreground transition-colors duration-1000 overflow-hidden pt-24 pb-16 lg:pt-32 lg:pb-24 border-b border-border/40">
            {/* Elegant Background Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff12_1px,transparent_1px),linear-gradient(to_bottom,#ffffff12_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none mix-blend-overlay"></div>

            <div className="container relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-8">
                {/* Left Typography Column */}
                <div className="flex-1 max-w-2xl text-left">
                    {/* Subtle Badge */}
                    <div className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-sm font-medium mb-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <span className="flex h-2 w-2 rounded-full bg-green-500 mr-2"></span>
                        New Collection Dropped
                    </div>

                    {richText && (
                        <div className="mb-8 animate-in fade-in slide-in-from-bottom-6 duration-1000">
                            <RichText
                                className="text-5xl lg:text-7xl xl:text-[5rem] font-bold tracking-tighter mb-6 leading-[1.05] text-primary-foreground font-heading"
                                data={richText}
                                enableGutter={false}
                            />
                            <p className="text-xl text-primary-foreground/80 font-medium max-w-lg leading-relaxed">
                                Premium quality threads designed for the bold. Express yourself with our latest print-on-demand drop. Custom fits, zero compromise.
                            </p>
                        </div>
                    )}

                    {Array.isArray(links) && links.length > 0 && (
                        <div className="flex flex-wrap items-center gap-4 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-150">
                            {links.map(({ link }, i) => (
                                <CMSLink
                                    key={i}
                                    {...link}
                                    className={`inline-flex items-center justify-center px-8 py-4 rounded-md text-base font-semibold transition-all duration-300 ${i === 0
                                        ? 'bg-primary-foreground text-primary shadow-lg hover:shadow-xl hover:-translate-y-0.5 opacity-90 hover:opacity-100'
                                        : 'bg-transparent border-2 border-primary-foreground/30 hover:border-primary-foreground hover:bg-primary-foreground/10 text-primary-foreground'
                                        }`}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {/* Right Visual Column */}
                <div className="flex-1 w-full lg:w-auto flex justify-center lg:justify-end animate-in fade-in slide-in-from-right-8 duration-1000 delay-300">
                    <div className="relative w-full max-w-[500px]">
                        {/* Decorative Backing */}
                        <div className="absolute -inset-4 md:-inset-6 bg-primary-foreground/10 rounded-2xl transform rotate-3 scale-105 opacity-50 mix-blend-overlay"></div>

                        {/* Featured Product Card Mock */}
                        <div className="relative bg-background text-foreground p-4 rounded-xl shadow-2xl border border-border/50 group">
                            <div className="aspect-[4/5] bg-neutral-100 dark:bg-neutral-800 rounded-lg overflow-hidden relative flex items-center justify-center">
                                <img
                                    src="/media/homepage_hero_1772167684995.png"
                                    alt="Featured Graphic Tee Collection"
                                    className="absolute inset-0 w-full h-full object-cover rounded-lg group-hover:scale-105 transition-transform duration-700"
                                />
                                <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-700"></div>
                            </div>
                            <div className="mt-4 flex items-center justify-between">
                                <div>
                                    <h3 className="font-semibold text-lg">Signature Essential Tee</h3>
                                    <p className="text-muted-foreground text-sm">Heavyweight Cotton</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-lg">$35.00</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

