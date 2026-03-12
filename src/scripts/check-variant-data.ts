import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'

async function run() {
  const payload = await getPayload({ config })
  const products = await payload.find({
    collection: 'products',
    where: {
      title: { contains: 'Áo Demo Size' }
    },
    limit: 1,
    depth: 1
  })
  
  if (products.docs.length > 0) {
    const p = products.docs[0]
    console.log(JSON.stringify(p.variants?.docs?.[0], null, 2))
  }
  process.exit(0)
}

run()
