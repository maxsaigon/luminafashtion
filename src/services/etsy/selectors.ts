/**
 * CSS Selectors for Etsy pages
 * Centralized here for easy maintenance when Etsy changes their layout
 *
 * IMPORTANT: These selectors may need periodic updates as Etsy modifies their HTML.
 * Check and update if the crawler starts returning empty results.
 */

export const ETSY_SELECTORS = {
    // Search results page
    search: {
        resultsList: '[data-search-results] ol, .search-listings-group ol',
        listingCard: '.wt-grid__item-xs-6, [data-listing-card]',
        listingLink: 'a.listing-link, a[data-listing-id]',
        listingTitle: '.v2-listing-card__info h3, .wt-text-caption',
        listingPrice: '.currency-value, .lc-price span.currency-value',
        listingPriceCurrency: '.currency-symbol',
        listingImage: '.wt-width-full img, .v2-listing-card__img img',
        listingShop: '.v2-listing-card__shop .wt-text-caption, .shop-name',
        pagination: {
            nextButton: '[data-page-next], .wt-action-group__item-container a[rel="next"]',
        },
    },

    // Individual listing page
    listing: {
        title: 'h1[data-buy-box-listing-title], h1.wt-text-body-01',
        price: '[data-buy-box-region="price"] .wt-text-title-03 span, .wt-text-title-03 .currency-value',
        description: '[data-product-details-description-text-content], #wt-content-toggle-product-details-read-more p',
        images: '#listing-page-image-carousel img, .carousel-pane img, [data-image-carousel] img',
        mainImage: '.wt-max-width-full img[data-src], img.wt-max-width-full',
        favorites: '[data-favorite-count], .wt-text-caption .favorite-count',
        tags: '.tag-card-title, [data-tag]',
        reviews: {
            count: '[data-reviews-count], .wt-text-link span',
            rating: '[data-rating] input[name="rating"]',
        },
        shopName: '[data-shop-name], .wt-text-link-no-underline.shop-name-and-title-container',
        breadcrumbs: '[data-appears-component-name="breadcrumbs"] a',
        quantity: '.wt-select__element option',
    },

    // Trending / Popular pages
    trending: {
        section: '[data-trending-listings], .wt-tab-container',
        cards: '.listing-card, [data-listing-card]',
    },
}

/**
 * Search URLs for different Etsy categories/queries
 */
export const ETSY_URLS = {
    trendingTshirts: (page = 1) =>
        `https://www.etsy.com/search?q=trending+t-shirt+design&ref=search_bar&page=${page}&order=most_relevant`,
    popularTshirts: (page = 1) =>
        `https://www.etsy.com/search?q=popular+graphic+tee&ref=search_bar&page=${page}&order=most_relevant`,
    bestSellerTshirts: (page = 1) =>
        `https://www.etsy.com/search?q=best+seller+t-shirt&ref=search_bar&page=${page}&order=most_relevant`,
    funnyTshirts: (page = 1) =>
        `https://www.etsy.com/search?q=funny+t-shirt+2025&ref=search_bar&page=${page}`,
    animeTshirts: (page = 1) =>
        `https://www.etsy.com/search?q=anime+t-shirt+trending&ref=search_bar&page=${page}`,
    vintageTshirts: (page = 1) =>
        `https://www.etsy.com/search?q=vintage+retro+t-shirt&ref=search_bar&page=${page}`,
    listing: (listingId: string) =>
        `https://www.etsy.com/listing/${listingId}`,
}

/**
 * User agents to rotate for anti-detection
 */
export const USER_AGENTS = [
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2.1 Safari/605.1.15',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:123.0) Gecko/20100101 Firefox/123.0',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:123.0) Gecko/20100101 Firefox/123.0',
]
