'use client';
import dynamic from 'next/dynamic'
const MapScreen = dynamic(() => import('@/components/map-screen'), { ssr: false })
export default function Page() { return <MapScreen /> }
