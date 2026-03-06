/**
 * AI SEO Optimization Engine
 * Uses DeepSeek API to generate SEO-optimized content for products
 */

import OpenAI from 'openai'
import { getPayload } from 'payload'
import config from '@payload-config'
import { SEO_SYSTEM_PROMPT, buildProductSEOPrompt } from './prompts'

interface SEOResult {
    seoTitle: string
    seoDescription: string
    seoKeywords: string[]
    productTitle: string
    productDescription: string
}

let openaiClient: OpenAI | null = null

function getDeepSeekClient(): OpenAI {
    if (!openaiClient) {
        const apiKey = process.env.DEEPSEEK_API_KEY
        if (!apiKey) {
            throw new Error('DEEPSEEK_API_KEY is not set in environment variables')
        }
        openaiClient = new OpenAI({
            apiKey,
            baseURL: 'https://api.deepseek.com',
        })
    }
    return openaiClient
}

/**
 * Generate SEO content for a product using DeepSeek
 */
export async function generateSEOContent(data: {
    title: string
    originalDescription: string
    tags: string[]
    category?: string
}): Promise<SEOResult> {
    const client = getDeepSeekClient()
    const model = process.env.DEEPSEEK_MODEL || 'deepseek-chat'

    const prompt = buildProductSEOPrompt(data)

    const completion = await client.chat.completions.create({
        model,
        messages: [
            { role: 'system', content: SEO_SYSTEM_PROMPT },
            { role: 'user', content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 1500,
        response_format: { type: 'json_object' },
    })

    const content = completion.choices[0]?.message?.content
    if (!content) {
        throw new Error('No content returned from DeepSeek')
    }

    const result = JSON.parse(content) as SEOResult

    // Validate the result
    if (!result.seoTitle || !result.seoDescription || !result.productDescription) {
        throw new Error('Invalid SEO result: missing required fields')
    }

    return result
}

/**
 * Optimize a single product's SEO by ID
 */
export async function optimizeProductSEO(productId: string): Promise<boolean> {
    const payload = await getPayload({ config })

    try {
        const product = await payload.findByID({
            collection: 'products',
            id: productId,
        })

        if (!product) {
            console.error(`Product ${productId} not found`)
            return false
        }

        const productData = product as any

        // Generate SEO content
        const seoResult = await generateSEOContent({
            title: productData.title || '',
            originalDescription: productData.etsyOriginalDescription || '',
            tags: productData.etsyTags || [],
        })

        // Update the product with SEO content
        await payload.update({
            collection: 'products',
            id: productId,
            data: {
                title: seoResult.productTitle || productData.title,
                meta: {
                    title: seoResult.seoTitle,
                    description: seoResult.seoDescription,
                },
                seoKeywords: seoResult.seoKeywords,
                seoStatus: 'optimized',
                aiGeneratedDescription: seoResult.productDescription,
            } as any,
        })

        console.log(`✨ SEO optimized: ${productData.title}`)
        return true
    } catch (error) {
        console.error(`Failed to optimize SEO for product ${productId}:`, error)

        // Mark as failed
        try {
            await payload.update({
                collection: 'products',
                id: productId,
                data: {
                    seoStatus: 'failed',
                } as any,
            })
        } catch {
            // Ignore
        }

        return false
    }
}

/**
 * Batch optimize all products with pending SEO status
 */
export async function optimizePendingSEO(): Promise<{
    optimized: number
    failed: number
}> {
    const payload = await getPayload({ config })
    let optimized = 0
    let failed = 0

    console.log('🤖 Starting batch SEO optimization...')

    const pendingProducts = await payload.find({
        collection: 'products',
        where: {
            seoStatus: {
                equals: 'pending',
            },
        },
        limit: 20, // Process 20 at a time to avoid rate limits
    })

    console.log(`📝 Found ${pendingProducts.docs.length} products pending SEO optimization`)

    for (const product of pendingProducts.docs) {
        const success = await optimizeProductSEO(product.id as string)
        if (success) {
            optimized++
        } else {
            failed++
        }

        // Rate limit: wait 1 second between API calls
        await new Promise((resolve) => setTimeout(resolve, 1000))
    }

    console.log(`✅ SEO optimization complete: ${optimized} optimized, ${failed} failed`)
    return { optimized, failed }
}
