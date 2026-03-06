import { RequiredDataFromCollectionSlug } from 'payload'

export const homeStaticData: () => RequiredDataFromCollectionSlug<'pages'> = () => {
  return {
    slug: 'home',
    _status: 'published',
    hero: {
      type: 'premium',
      richText: {
        root: {
          type: 'root',
          children: [
            {
              type: 'heading',
              children: [
                {
                  type: 'text',
                  detail: 0,
                  format: 0,
                  mode: 'normal',
                  style: '',
                  text: 'Define Your Style, ',
                  version: 1,
                },
                {
                  type: 'text',
                  detail: 0,
                  format: 1, // bold
                  mode: 'normal',
                  style: '',
                  text: 'Wear Your Passion.',
                  version: 1,
                }
              ],
              direction: 'ltr',
              format: 'center',
              indent: 0,
              tag: 'h1',
              version: 1,
            },
          ],
          direction: 'ltr',
          format: '',
          indent: 0,
          version: 1,
        },
      },
      links: [
        {
          link: {
            type: 'custom',
            url: '/products',
            label: 'Shop All Trends',
            appearance: 'default',
          },
        },
        {
          link: {
            type: 'custom',
            url: '/categories',
            label: 'Explore Collections',
            appearance: 'outline',
          },
        },
      ],
    },
    layout: [
      {
        blockType: 'featureHighlights',
        blockName: 'Features',
      },
      {
        blockType: 'archive',
        blockName: 'Trending Now',
        populateBy: 'collection',
        relationTo: 'products',
        limit: 8,
        introContent: {
          root: {
            type: 'root',
            children: [
              {
                type: 'heading',
                children: [
                  {
                    type: 'text',
                    text: 'Trending Now',
                    version: 1,
                  }
                ],
                tag: 'h2',
                version: 1,
              }
            ],
            direction: 'ltr',
            version: 1,
          }
        }
      },
      {
        blockType: 'cta',
        blockName: 'Newsletter Sign Up',
        richText: {
          root: {
            type: 'root',
            children: [
              {
                type: 'heading',
                children: [
                  {
                    type: 'text',
                    text: 'Join the Community',
                    version: 1,
                  }
                ],
                tag: 'h2',
                version: 1,
              },
              {
                type: 'paragraph',
                children: [
                  {
                    type: 'text',
                    text: 'Get 15% off your first order and exclusive access to new drops.',
                    version: 1,
                  }
                ],
                version: 1,
              }
            ],
            direction: 'ltr',
            version: 1,
          }
        },
        links: [
          {
            link: {
              type: 'custom',
              url: '/create-account',
              label: 'Sign Up Now',
              appearance: 'default',
            },
          }
        ],
      }
    ],
    meta: {
      description: 'Lumina Fashion - Premium Contemporary Fashion for every style.',
      title: 'Lumina Fashion | Premium Contemporary Fashion',
    },
    title: 'Home',

  } as any

}

