'use client';
import dynamic from 'next/dynamic'
const ParentsScreen = dynamic(() => import('@/components/parents-screen'), { ssr: false })
export default function Page() { return <ParentsScreen /> }
