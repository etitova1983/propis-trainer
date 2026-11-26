import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Пропись-тренажёр',
    short_name: 'Прописи',
    description: 'Каллиграфический тренажёр письма для детей',
    start_url: '/',
    display: 'standalone',
    background_color: '#FBF7EE',
    theme_color: '#2F8F83',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  }
}
