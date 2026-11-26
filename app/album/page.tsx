'use client';
import dynamic from 'next/dynamic'
const AlbumScreen = dynamic(() => import('@/components/album-screen'), { ssr: false })
export default function Page() { return <AlbumScreen /> }
