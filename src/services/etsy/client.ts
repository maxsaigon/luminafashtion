/**
 * Etsy Data Extractor using Firecrawl API
 *
 * Strategy: Scrape etsy.com/trending (confirmed working) and
 * individual listing pages for detail enrichment.
 * Search/category pages are blocked by Etsy's anti-bot.
 *
 * Firecrawl handles anti-bot bypass, JS rendering, and proxy rotation.
 * Free tier: 500 credits (1 page = 1 credit).
 * Sign up at https://www.firecrawl.dev to get an API key.
 */

import FirecrawlApp from '@mendable/firecrawl-js'

export interface CrawledListing {
  listingId: string
  title: string
  price: number
  currency: string
  imageUrls: string[]
  url: string
  favorites: number
  shopName: string
  tags: string[]
  description: string
}

/**
 * Parse listings from trending page markdown
 */
function parseListingsFromMarkdown(markdown: string): CrawledListing[] {
  const listings: CrawledListing[] = []
  const seen = new Set<string>()

  // Strategy 1: Extract [title](url) links pointing to listings
  const linkPattern = /\[([^\]]+)\]\((https:\/\/www\.etsy\.com\/listing\/(\d+)[^)]*)\)/g
  let match

  while ((match = linkPattern.exec(markdown)) !== null) {
    const title = match[1].trim()
    const url = match[2]
    const listingId = match[3]

    if (seen.has(listingId) || !title || title.length < 3) continue
    seen.add(listingId)

    // Find price near this listing (search in context window)
    const contextStart = Math.max(0, match.index - 300)
    const contextEnd = Math.min(markdown.length, match.index + match[0].length + 300)
    const context = markdown.substring(contextStart, contextEnd)

    // Price patterns: $XX.XX, USD XX.XX
    const priceMatch = context.match(/\$\s*([\d,]+\.?\d*)/)?.[1]
    const price = priceMatch ? parseFloat(priceMatch.replace(',', '')) : 0

    // Image near this listing
    const imgMatch = context.match(/!\[[^\]]*\]\(([^)]+)\)/)
    const imageUrl = imgMatch ? imgMatch[1] : ''

    listings.push({
      listingId,
      title: title.substring(0, 200),
      price,
      currency: 'USD',
      imageUrls: imageUrl ? [imageUrl] : [],
      url,
      favorites: 0,
      shopName: '',
      tags: [],
      description: '',
    })
  }

  // Strategy 2: Plain URL extraction (backup for trending page)
  const urlPattern = /https:\/\/www\.etsy\.com\/listing\/(\d+)\/([a-z0-9-]+)/g
  while ((match = urlPattern.exec(markdown)) !== null) {
    const listingId = match[1]
    if (seen.has(listingId)) continue
    seen.add(listingId)

    // Build title from slug
    const slug = match[2]
    const title = slug
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ')

    // Find price in context
    const ctx = markdown.substring(
      Math.max(0, match.index - 200),
      Math.min(markdown.length, match.index + match[0].length + 200),
    )
    const priceMatch = ctx.match(/\$\s*([\d,]+\.?\d*)/)?.[1]
    const price = priceMatch ? parseFloat(priceMatch.replace(',', '')) : 0

    listings.push({
      listingId,
      title: title.substring(0, 200),
      price,
      currency: 'USD',
      imageUrls: [],
      url: match[0],
      favorites: 0,
      shopName: '',
      tags: [],
      description: '',
    })
  }

  return listings
}

/**
 * Filter listings that are t-shirt related
 */
function filterTshirtListings(listings: CrawledListing[]): CrawledListing[] {
  const tshirtKeywords = [
    't-shirt', 'tshirt', 't shirt', 'tee', 'shirt',
    'graphic tee', 'vintage tee', 'retro tee',
    'áo thun', 'áo phông',
  ]

  return listings.filter((listing) => {
    const text = `${listing.title} ${listing.description}`.toLowerCase()
    return tshirtKeywords.some((kw) => text.includes(kw))
  })
}

/**
 * Main Etsy Crawler using Firecrawl
 */
export class EtsyCrawler {
  private firecrawl: any = null
  private maxPages: number

  constructor(options?: { maxPages?: number }) {
    this.maxPages = options?.maxPages ?? 2

    const apiKey = process.env.FIRECRAWL_API_KEY
    if (apiKey) {
      const app = new FirecrawlApp({ apiKey })
      this.firecrawl = (app as any).v1 || app
    }
  }

  /**
   * Crawl Etsy for trending t-shirts
   * Uses /trending page (confirmed working) as primary source
   */
  async crawlTrendingTshirts(): Promise<CrawledListing[]> {
    if (!this.firecrawl) {
      throw new Error(
        'FIRECRAWL_API_KEY is not set. Get a free API key at https://www.firecrawl.dev',
      )
    }

    console.log('🔍 Starting Etsy crawl via Firecrawl...')
    const allListings: CrawledListing[] = []

    // URLs that are confirmed accessible via Firecrawl
    const urls = [
      { label: 'Trending page', url: 'https://www.etsy.com/trending' },
      { label: 'Trending gifts', url: 'https://www.etsy.com/trending/gifts' },
      { label: 'Popular right now', url: 'https://www.etsy.com/featured' },
    ]

    for (const { label, url } of urls) {
      try {
        console.log(`\n📄 Crawling: ${label}...`)

        const result = await this.firecrawl.scrapeUrl(url, {
          formats: ['markdown'],
          waitFor: 5000,
        })

        if (result.success && result.markdown) {
          const listings = parseListingsFromMarkdown(result.markdown)
          console.log(`   Found ${listings.length} listings`)
          allListings.push(...listings)
        } else {
          console.log(`   No data (${result.success ? 'empty' : 'blocked'})`)
        }

        // Delay between requests
        await new Promise((r) => setTimeout(r, 2000 + Math.random() * 2000))
      } catch (error: any) {
        console.error(`   Error crawling ${label}: ${error.message}`)
      }
    }

    // Deduplicate
    const unique = this.deduplicateListings(allListings)

    // Filter for t-shirt related
    const tshirts = filterTshirtListings(unique)

    console.log(`\n📦 Total: ${unique.length} unique listings, ${tshirts.length} t-shirt related`)

    // If we have enough t-shirts, return those. Otherwise return all (trending products).
    return tshirts.length >= 5 ? tshirts : unique
  }

  /**
   * Crawl a single listing for detail (description, images, tags)
   */
  async crawlListingDetail(listingUrl: string): Promise<Partial<CrawledListing> | null> {
    if (!this.firecrawl) return null

    try {
      console.log(`   📝 Fetching detail: ${listingUrl.substring(0, 60)}...`)
      const result = await this.firecrawl.scrapeUrl(listingUrl, {
        formats: ['markdown'],
        waitFor: 3000,
      })

      if (!result.success || !result.markdown) return null

      const md = result.markdown

      // Skip error pages
      if (md.includes('Uh oh!') || md.includes('page you were looking for was not found')) {
        return null
      }

      // Extract description (various patterns)
      let description = ''
      const descPatterns = [
        /(?:Description|Item details|About this item|Highlights)[:\s]*\n([\s\S]{30,600}?)(?:\n\n|\n#|\n\*\*)/i,
        /(?:Details|Product info)[:\s]*\n([\s\S]{30,400}?)(?:\n\n|\n#)/i,
      ]
      for (const pattern of descPatterns) {
        const descMatch = md.match(pattern)
        if (descMatch) {
          description = descMatch[1].trim()
          break
        }
      }

      // Extract images
      const imgPattern = /!\[([^\]]*)\]\(([^)]+)\)/g
      const imageUrls: string[] = []
      let imgMatch
      while ((imgMatch = imgPattern.exec(md)) !== null) {
        const src = imgMatch[2]
        if (src.includes('etsy') && !imageUrls.includes(src)) {
          imageUrls.push(src)
        }
      }

      // Extract tags/keywords
      const tags: string[] = []
      const tagPatterns = [
        /Tags?:\s*(.+)/i,
        /#([a-zA-Z][a-zA-Z0-9]+)/g,
      ]
      for (const pattern of tagPatterns) {
        const matches = md.matchAll(pattern as any)
        for (const m of matches) {
          const tag = (m[1] || m[0]).trim()
          if (tag.length > 2 && tag.length < 50) tags.push(tag)
        }
      }

      // Extract favorites
      let favorites = 0
      const favMatch = md.match(/(\d[\d,]*)\s*(?:favorites?|fav)/i)
      if (favMatch) {
        favorites = parseInt(favMatch[1].replace(',', ''))
      }

      return {
        description: description.substring(0, 500),
        imageUrls: imageUrls.slice(0, 10),
        tags: [...new Set(tags)].slice(0, 15),
        favorites,
      }
    } catch {
      return null
    }
  }

  /**
   * Remove duplicate listings
   */
  private deduplicateListings(listings: CrawledListing[]): CrawledListing[] {
    const seen = new Map<string, CrawledListing>()
    for (const listing of listings) {
      if (!seen.has(listing.listingId)) {
        seen.set(listing.listingId, listing)
      }
    }
    return Array.from(seen.values())
  }
}
