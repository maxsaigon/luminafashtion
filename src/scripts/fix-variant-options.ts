import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'

async function run() {
  const payload = await getPayload({ config })
  payload.logger.info('Fixing variant options labels...')

  const options = await payload.find({
    collection: 'variantOptions',
    limit: 1000,
  })

  // Known sizes to their proper uppercase labels without prices:
  const properLabels: Record<string, string> = {
    xs: 'XS', s: 'S', m: 'M', l: 'L', xl: 'XL',
    '2xl': '2XL', '3xl': '3XL', '4xl': '4XL', '5xl': '5XL',
    black: 'Black', white: 'White', red: 'Red', blue: 'Blue', green: 'Green'
  }

  for (const opt of options.docs) {
    const val = opt.value.toLowerCase()
    if (properLabels[val] && opt.label !== properLabels[val]) {
      payload.logger.info(`Updating option ${opt.value} label from "${opt.label}" to "${properLabels[val]}"`)
      await payload.update({
        collection: 'variantOptions',
        id: opt.id,
        data: {
          label: properLabels[val],
        }
      })
    }
  }

  payload.logger.info('Done sorting out variant options labels!')
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
