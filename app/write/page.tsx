'use client';
import dynamic from 'next/dynamic'
const WriteScreen = dynamic(() => import('@/components/write-screen'), { ssr: false })
export default function Page() { return <WriteScreen /> }
