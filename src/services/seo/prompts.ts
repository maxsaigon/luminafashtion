/**
 * SEO Prompt Templates for AI-powered product optimization
 * Language: English
 */

export const SEO_SYSTEM_PROMPT = `You are a top SEO expert for Lumina Fashion, a premium fashion e-commerce website selling contemporary clothing with quality craftsmanship.
Goal: Optimize product content to rank high on Google search.
Target audience: Fashion-forward shoppers aged 18-35 who love trendy, unique clothing from Etsy.
Always return results as valid JSON without markdown formatting.`

export function buildProductSEOPrompt(data: {
  title: string
  originalDescription: string
  tags: string[]
  category?: string
}): string {
  return `Based on the following product information:

**Original Title:** ${data.title}
**Original Description:** ${data.originalDescription.substring(0, 500)}
**Tags:** ${data.tags.join(', ')}
${data.category ? `**Category:** ${data.category}` : ''}

Generate SEO-optimized content in ENGLISH, return as JSON:

{
  "seoTitle": "SEO title (50-60 characters, contains main keyword, click-worthy)",
  "seoDescription": "Meta description (150-160 characters, clear CTA, contains keyword)",
  "seoKeywords": ["keyword1", "keyword2", "...up to 10 relevant keywords"],
  "productTitle": "Attractive English product title (concise, memorable)",
  "productDescription": "Product description 150-250 words in English: describe the design, materials, what style it fits, how to style it, and why to buy. Write naturally without keyword stuffing."
}

NOTES:
- Include keywords like "trending", "handmade", "Etsy", "2025" where appropriate
- Description should mention materials, fit/style, and styling suggestions
- SEO title should start with the main keyword`
}
