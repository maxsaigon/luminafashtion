/**
 * Transform crawled Etsy listing data into Payload CMS Product format
 */

import type { CrawledListing } from './client'

export interface TransformedProduct {
    title: string
    etsyListingId: string
    etsyUrl: string
    etsyOriginalDescription: string
    etsyTags: string[]
    priceUSD: number
    trendScore: number
    imageUrls: string[]
    syncedAt: string
}

/**
 * Calculate a trend score based on available data
 * When crawling (vs API), we have less data, so scoring is simpler
 */
function calculateTrendScore(listing: CrawledListing, position: number): number {
    let score = 0

    // Position bonus: earlier in search results = higher score
    score += Math.max(100 - position * 2, 0)

    // Favorites bonus
    score += listing.favorites * 0.5

    // Price signal: very cheap or very expensive may be less trendy
    if (listing.price >= 15 && listing.price <= 35) {
        score += 20 // Sweet spot for t-shirts
    }

    // Has images bonus
    if (listing.imageUrls.length > 0) {
        score += 10
    }

    return Math.round(score)
}

/**
 * Clean and format the title
 */
function cleanTitle(title: string): string {
    return title
        .replace(/[|•★☆✦✧]/g, '-')
        .replace(/\s+/g, ' ')
        .replace(/^[-\s]+|[-\s]+$/g, '')
        .substring(0, 200)
        .trim()
}

/**
 * Transform a crawled listing into our product format
 */
export function transformCrawledListing(
    listing: CrawledListing,
    position: number,
): TransformedProduct {
    return {
        title: cleanTitle(listing.title),
        etsyListingId: listing.listingId,
        etsyUrl: listing.url,
        etsyOriginalDescription: listing.description || '',
        etsyTags: listing.tags || [],
        priceUSD: listing.price,
        trendScore: calculateTrendScore(listing, position),
        imageUrls: listing.imageUrls,
        syncedAt: new Date().toISOString(),
    }
}

/**
 * Transform multiple crawled listings
 */
export function transformCrawledListings(
    listings: CrawledListing[],
): TransformedProduct[] {
    return listings
        .map((listing, index) => transformCrawledListing(listing, index))
        .sort((a, b) => b.trendScore - a.trendScore)
}
