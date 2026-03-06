import type { Metadata } from 'next'

import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { ChevronRight } from 'lucide-react'
import Link from 'next/link'

// Sample blog data for UI showcase
const blogPosts = [
    {
        id: 1,
        title: 'The Minimalist Wardrobe: How to Build Your Capsule Collection',
        excerpt:
            'Discover the art of dressing with less. We explore the essential pieces every fashion-forward individual needs to create a versatile and sustainable wardrobe that stands the test of time...',
        category: 'Style Guide',
        author: 'admin',
        date: '2024-10-12',
        day: '12',
        month: 'Oct',
        image:
            'https://lh3.googleusercontent.com/aida-public/AB6AXuASkAy_vEuFbZwsAxUjUYnvVbDZNVft9L9U1Y1Bw3rGCXHUs8MCpfxdbiG4KYgDpvFZavCAe1Ck6WH_m7aWQWRZwqEHILRIJ7v2BB1b5z2c8qJh6iJqFs_n8Bg1IvMvP7wV0TTyo24tf5M1EZfThQBHpKtpq8aZpEP8XLSXsMMtQ7v3wfhxBCWlvoHNCf3DHIVusq3Bkw1j7EH8z2wXpErI_N5I_ObohC6rLd9k4bneIG6sINIHv_Pp95JZNmohd2snLORkLUvHS9nu',
    },
    {
        id: 2,
        title: "Autumn/Winter 2024: The Colors You'll Be Seeing Everywhere",
        excerpt:
            "From deep burgundy to earthy olive, this season's palette is all about warmth and sophistication. Learn how to incorporate these trending hues into your daily outfits effortlessly...",
        category: 'Trends',
        author: 'admin',
        date: '2024-10-08',
        day: '08',
        month: 'Oct',
        image:
            'https://lh3.googleusercontent.com/aida-public/AB6AXuBL5GNrAHpztuXKYKy0hnqNQ3hCsBUwVDMtHx3GHDWx9ZBzbHOZHk-wccyOUIDaDG47FTMrsJueOUETcRzuOh0tztdTCdT5F0GXe2A9sRwZeCx33aGaaJ1JYD2lfiWb7u3J1gqtjVj01TPKEwP_fxTVWovRQUKIeJMkYFNbsV9aUWuwg_ygVMmgGbmK_2-pelrke3B_SnpVuv9Er4RylgsdTXuc1HQo9owZZvGGcV_woDOh49yYPQexFLDShWcumQtiqUiR_sVpfSy2',
    },
    {
        id: 3,
        title: 'Sustainable Fashion: Why it Matters More Than Ever',
        excerpt:
            'In a world of fast fashion, choosing sustainable options is more important than ever. Discover how ethical choices can transform both your style and the industry...',
        category: 'Editorial',
        author: 'admin',
        date: '2024-09-20',
        day: '20',
        month: 'Sep',
        image:
            'https://lh3.googleusercontent.com/aida-public/AB6AXuALGzX3Zj-80Sm7kDhq7Je18RH2r1QxHiwJEzeC4EpT62l3dTrIoF0Kdck610RknbYRF7n_POlP9sGo7CHB9sOn169dEjVfir0oZp3ynra_JxwdxqJxMxH8YRZLbTJUJsa_RE0TzEURAaw0ieb4GWKWg7ZCN9sYOjQHDKYwi9CLki8mRkF7aej2pGDgJ6QTPG7Rp75bV5ngyjdCkGFHtquhZ95wFGmzqu6jmNgDeIhAPXyiskvS5QwHuPFiGB1eswQD-NbwyqUBCQWB',
    },
]

const categories = [
    { name: 'Fashion Trends', count: 12 },
    { name: 'Lifestyle', count: 8 },
    { name: 'Accessories', count: 5 },
    { name: 'Style Guide', count: 15 },
    { name: 'Editorial', count: 3 },
]

const recentPosts = [
    {
        title: 'The Best Luxury Shopping Districts in Paris',
        date: 'Oct 05, 2024',
        image:
            'https://lh3.googleusercontent.com/aida-public/AB6AXuBewW2xcuzGipblNS-prZyhhuHesb_NyuALctpPKpQK5lXY2h_lgqUfmBWToiI5ky6_0rP8_15fn6dPd2r75THabixk2ixTlS0p5QI4ecNgSATRPNC6acgXu9fCRMJq9Mh1WD-sbtzmtcsuvbF2ZDXBaX2SqzyP5q2tycv0iEXehQN5vAiXwox0QvuVoFrT8qQ6S-yglHxGRQYEqmjaJ65jz9u13AX7jY_nHc4V-J6Y7P5reTQArAPn-gBeihX5U3hXaPzrXpSQJ_zc',
    },
    {
        title: 'How to Style a Classic Trench Coat for Any Occasion',
        date: 'Sep 28, 2024',
        image:
            'https://lh3.googleusercontent.com/aida-public/AB6AXuDwk4RwYp4hRZu4VSGRTPtu1DZHJjCKpVUSjYJE5jZUqUho6zc-B1RWjIFtXzSCJUvEHAAQF7tFS8FtSgz4UeLX_YNsUmLKeRhzCMs7mAzwKnfC8AkejSpGH2UXQL3JD-RpcJyHtDV4m6RCXRS3Iu4ZXc2WAcEQioE-B116Nv1w3MUofCPNCMabq6Da3VJEGhopjr_d5R1mLX6gqDKx91BCS3gKNZWbNbHZo9Hm76piYHaNZ3F_2290Vum_OUP74hkgPCPmQee_LUBa',
    },
    {
        title: 'Sustainable Fashion: Why it Matters More Than Ever',
        date: 'Sep 20, 2024',
        image:
            'https://lh3.googleusercontent.com/aida-public/AB6AXuALGzX3Zj-80Sm7kDhq7Je18RH2r1QxHiwJEzeC4EpT62l3dTrIoF0Kdck610RknbYRF7n_POlP9sGo7CHB9sOn169dEjVfir0oZp3ynra_JxwdxqJxMxH8YRZLbTJUJsa_RE0TzEURAaw0ieb4GWKWg7ZCN9sYOjQHDKYwi9CLki8mRkF7aej2pGDgJ6QTPG7Rp75bV5ngyjdCkGFHtquhZ95wFGmzqu6jmNgDeIhAPXyiskvS5QwHuPFiGB1eswQD-NbwyqUBCQWB',
    },
]

export default function BlogPage() {
    return (
        <div className="container py-8 md:py-12">
            {/* Hero Header */}
            <div className="mb-10 md:mb-14 flex flex-col items-center text-center">
                <nav className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-[0.2em] mb-4">
                    <Link className="hover:text-primary transition-colors" href="/">
                        Home
                    </Link>
                    <span>/</span>
                    <span className="text-foreground">Journal</span>
                </nav>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-foreground leading-tight font-[family-name:var(--font-heading)]">
                    THE BLOG
                </h1>
                <div className="w-16 h-1 bg-primary mt-6 rounded-full" />
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
                {/* Main Content */}
                <div className="lg:col-span-8 space-y-12 md:space-y-16">
                    {blogPosts.map((post) => (
                        <article key={post.id} className="group">
                            <div className="relative overflow-hidden rounded-xl mb-6">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    className="w-full aspect-[16/9] object-cover transition-transform duration-700 group-hover:scale-105"
                                    alt={post.title}
                                    src={post.image}
                                />
                                <div className="absolute top-6 left-6 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-center shadow-lg">
                                    <span className="block text-lg font-black leading-none">{post.day}</span>
                                    <span className="block text-[10px] font-bold uppercase tracking-widest">
                                        {post.month}
                                    </span>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-primary">
                                    <span>{post.category}</span>
                                    <span className="w-1 h-1 bg-border rounded-full" />
                                    <span className="text-muted-foreground">By {post.author}</span>
                                </div>
                                <h2 className="text-2xl md:text-3xl font-black group-hover:text-primary transition-colors leading-tight font-[family-name:var(--font-heading)]">
                                    <Link href="#">{post.title}</Link>
                                </h2>
                                <p className="text-muted-foreground leading-relaxed text-base md:text-lg">
                                    {post.excerpt}
                                </p>
                                <Link
                                    className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-widest border-b-2 border-primary pb-1 hover:text-primary transition-all"
                                    href="#"
                                >
                                    Read More
                                    <ChevronRight className="w-4 h-4" />
                                </Link>
                            </div>
                        </article>
                    ))}

                    {/* Pagination */}
                    <div className="flex items-center justify-center gap-2 pt-6 md:pt-10">
                        <span className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
                            1
                        </span>
                        <Link
                            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-muted font-bold transition-colors"
                            href="#"
                        >
                            2
                        </Link>
                        <Link
                            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-muted font-bold transition-colors"
                            href="#"
                        >
                            3
                        </Link>
                        <span className="px-2 text-muted-foreground">...</span>
                        <Link
                            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-muted font-bold transition-colors"
                            href="#"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </Link>
                    </div>
                </div>

                {/* Sidebar */}
                <aside className="lg:col-span-4 space-y-8 md:space-y-10 lg:space-y-12">
                    {/* About Me */}
                    <div className="bg-card p-6 md:p-8 rounded-xl border border-border">
                        <h3 className="text-sm font-black uppercase tracking-[0.2em] mb-6 border-l-4 border-primary pl-4">
                            About Us
                        </h3>
                        <div className="space-y-4">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                className="w-full aspect-square object-cover rounded-lg grayscale hover:grayscale-0 transition-all duration-500"
                                alt="Fashion editorial portrait"
                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAmk8xP23ovtu6kOm6_JZqUP2CkGS39h876p0i04hEuTrOU1K0VVFjI___IknQjrKJM_JY0Qqw_qEPBHELs_ZustgK5Y53hgbwTrypxuezD61u9XTVe7BeidVrrqVV8RzFO0qJAIudOLgeFmkVXcYxJ8G6ZC29A6VeYFmige7xCTmqDRs_ibpPTx5vd0ZSXYXIJUm8zhQ8NnZjWl0wB6n4TxRf5990U7KeLb7K61CBIjREq615R8jE091yrXnBtOYnMqpSalU1qJ_7X"
                            />
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                Welcome to Lumina Fashion journal. We share daily inspirations
                                and tips on how to elevate your personal style with curated
                                fashion insights.
                            </p>
                        </div>
                    </div>

                    {/* Categories */}
                    <div className="bg-card p-6 md:p-8 rounded-xl border border-border">
                        <h3 className="text-sm font-black uppercase tracking-[0.2em] mb-6 border-l-4 border-primary pl-4">
                            Categories
                        </h3>
                        <ul className="space-y-3">
                            {categories.map((cat) => (
                                <li key={cat.name}>
                                    <Link
                                        className="flex items-center justify-between text-sm font-semibold hover:text-primary transition-colors py-1 group"
                                        href="#"
                                    >
                                        <span>{cat.name}</span>
                                        <span className="text-muted-foreground group-hover:text-primary">
                                            ({String(cat.count).padStart(2, '0')})
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Recent Posts */}
                    <div className="bg-card p-6 md:p-8 rounded-xl border border-border">
                        <h3 className="text-sm font-black uppercase tracking-[0.2em] mb-6 border-l-4 border-primary pl-4">
                            Recent Posts
                        </h3>
                        <div className="space-y-6">
                            {recentPosts.map((post, i) => (
                                <Link className="flex gap-4 group" href="#" key={i}>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        className="w-20 h-20 object-cover rounded-lg group-hover:opacity-80 transition-opacity flex-shrink-0"
                                        alt={post.title}
                                        src={post.image}
                                    />
                                    <div className="flex-1 min-w-0">
                                        <h4 className="text-sm font-bold line-clamp-2 group-hover:text-primary transition-colors">
                                            {post.title}
                                        </h4>
                                        <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1 block">
                                            {post.date}
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Newsletter */}
                    <div className="bg-primary p-6 md:p-8 rounded-xl text-primary-foreground">
                        <h3 className="text-sm font-black uppercase tracking-[0.2em] mb-4">Newsletter</h3>
                        <p className="text-sm font-medium mb-6 opacity-90">
                            Get the latest fashion news and exclusive offers delivered to your inbox.
                        </p>
                        <form className="space-y-3">
                            <input
                                className="w-full bg-white/20 border border-primary-foreground/10 rounded-lg placeholder:text-primary-foreground/60 focus:ring-2 focus:ring-primary-foreground text-sm py-3 px-4"
                                placeholder="Your email address"
                                type="email"
                            />
                            <button
                                className="w-full bg-foreground text-background font-black uppercase tracking-widest py-3 rounded-lg hover:opacity-90 transition-opacity"
                                type="submit"
                            >
                                Subscribe
                            </button>
                        </form>
                    </div>
                </aside>
            </div>
        </div>
    )
}

export const metadata: Metadata = {
    title: 'Blog',
    description:
        'Fashion tips, style guides, and trend analysis from the Lumina Fashion team.',
    openGraph: mergeOpenGraph({
        title: 'Blog',
        url: '/blog',
    }),
}
