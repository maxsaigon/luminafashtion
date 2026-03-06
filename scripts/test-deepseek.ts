/**
 * Standalone Test: DeepSeek API
 * Run with: npx tsx scripts/test-deepseek.ts
 *
 * Tests the DeepSeek API connection and SEO content generation
 * without needing MongoDB or Payload CMS running.
 */

import 'dotenv/config'
import OpenAI from 'openai'

async function testDeepSeek() {
    console.log('🧪 Testing DeepSeek API...\n')

    const apiKey = process.env.DEEPSEEK_API_KEY
    if (!apiKey) {
        console.error('❌ DEEPSEEK_API_KEY not found in .env')
        process.exit(1)
    }
    console.log(`✅ API key found: ${apiKey.substring(0, 8)}...${apiKey.substring(apiKey.length - 4)}`)

    const client = new OpenAI({
        apiKey,
        baseURL: 'https://api.deepseek.com',
    })

    const model = process.env.DEEPSEEK_MODEL || 'deepseek-chat'
    console.log(`📡 Model: ${model}`)
    console.log(`🌐 Base URL: https://api.deepseek.com`)
    console.log('\n⏳ Sending test request...\n')

    // Test with a sample product
    const sampleProduct = {
        title: 'Retro Vintage Sunset Mountain T-Shirt - Hiking Outdoor Adventure Tee',
        description: 'Vintage retro sunset mountain graphic tee. Perfect for hiking and outdoor adventure lovers.',
        tags: ['vintage t-shirt', 'mountain tee', 'hiking shirt', 'retro sunset', 'outdoor adventure'],
    }

    const systemPrompt = `Bạn là chuyên gia SEO cho website bán áo thun tại Việt Nam (HotTrendshirt).
Luôn trả về kết quả dưới dạng JSON hợp lệ, không thêm markdown.`

    const userPrompt = `Dựa trên thông tin sản phẩm áo thun sau:

**Tên gốc (tiếng Anh):** ${sampleProduct.title}
**Mô tả gốc:** ${sampleProduct.description}
**Tags:** ${sampleProduct.tags.join(', ')}

Hãy tạo nội dung SEO tối ưu bằng TIẾNG VIỆT, trả về JSON:

{
  "seoTitle": "Tiêu đề SEO (50-60 ký tự)",
  "seoDescription": "Meta description (150-160 ký tự)",
  "seoKeywords": ["keyword1", "keyword2", "...tối đa 10 keywords"],
  "productTitle": "Tên sản phẩm tiếng Việt",
  "productDescription": "Mô tả sản phẩm 100-150 từ bằng tiếng Việt"
}`

    try {
        const startTime = Date.now()

        const completion = await client.chat.completions.create({
            model,
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt },
            ],
            temperature: 0.7,
            max_tokens: 1500,
            response_format: { type: 'json_object' },
        })

        const duration = ((Date.now() - startTime) / 1000).toFixed(1)
        const content = completion.choices[0]?.message?.content

        if (!content) {
            console.error('❌ No content returned from DeepSeek')
            process.exit(1)
        }

        console.log('═'.repeat(60))
        console.log(`✅ DeepSeek responded in ${duration}s`)
        console.log(`📊 Tokens: ${completion.usage?.prompt_tokens} input, ${completion.usage?.completion_tokens} output`)
        console.log('═'.repeat(60))

        // Parse and display
        const result = JSON.parse(content)
        console.log('\n📝 SEO Title:', result.seoTitle)
        console.log(`   (${result.seoTitle?.length || 0} chars)`)
        console.log('\n📝 Meta Description:', result.seoDescription)
        console.log(`   (${result.seoDescription?.length || 0} chars)`)
        console.log('\n📝 Product Title (VN):', result.productTitle)
        console.log('\n🏷️  Keywords:', result.seoKeywords?.join(', '))
        console.log('\n📄 Product Description (VN):')
        console.log('   ' + result.productDescription?.substring(0, 300))

        console.log('\n' + '═'.repeat(60))
        console.log('✅ DeepSeek API TEST PASSED!')
        console.log('═'.repeat(60))
    } catch (error: any) {
        console.error('═'.repeat(60))
        console.error('❌ DeepSeek API TEST FAILED!')
        console.error('═'.repeat(60))
        console.error('\nError:', error.message)
        if (error.status) console.error('Status:', error.status)
        if (error.code) console.error('Code:', error.code)
        process.exit(1)
    }
}

testDeepSeek().catch(console.error)
