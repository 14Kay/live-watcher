"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import type { Streamer, AppSettings, LiveStatus } from "@/types"
import { getPlatformAdapter } from "@/lib/platforms"
import { createProxyFetch } from "@/lib/proxy"

/**
 * 定时轮询开播状态 Hook
 */
export function useLiveStatus(
    streamers: Streamer[],
    settings: AppSettings,
    onUpdate: (updates: Array<{
        id: string
        liveStatus: LiveStatus
        nickname?: string
        avatar?: string
        liveTitle?: string
    }>) => void,
) {
    const [checking, setChecking] = useState(false)
    const [lastCheckTime, setLastCheckTime] = useState<number>(0)
    const [progress, setProgress] = useState({ done: 0, total: 0 })
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
    const onUpdateRef = useRef(onUpdate)
    onUpdateRef.current = onUpdate

    // 执行一次全量检查
    const checkAll = useCallback(async () => {
        if (streamers.length === 0) return
        setChecking(true)
        setProgress({ done: 0, total: streamers.length })

        const proxyFetch = createProxyFetch(settings)
        // 控制并发数为 5，避免被代理封 IP
        const MAX_CONCURRENT = 5
        let currentIndex = 0
        let completedCount = 0

        const workers = Array.from({ length: Math.min(MAX_CONCURRENT, streamers.length) }, async () => {
            while (currentIndex < streamers.length) {
                const index = currentIndex++
                const streamer = streamers[index]

                try {
                    const adapter = getPlatformAdapter(streamer.platform)
                    const status = await adapter.fetchStatus(streamer.roomId, proxyFetch)
                    onUpdateRef.current([{
                        id: streamer.id,
                        liveStatus: status.liveStatus,
                        nickname: status.nickname,
                        avatar: status.avatar,
                        liveTitle: status.liveTitle,
                    }])
                } catch (err) {
                    console.warn(`检查失败 [${streamer.platform}/${streamer.roomId}]:`, err)
                    onUpdateRef.current([{
                        id: streamer.id,
                        liveStatus: "error",
                    }])
                } finally {
                    completedCount++
                    setProgress({ done: completedCount, total: streamers.length })
                }
            }
        })

        await Promise.all(workers)

        setLastCheckTime(Date.now())
        setChecking(false)
    }, [streamers, settings])

    // 设置定时轮询
    useEffect(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current)
        }

        const intervalMs = settings.refreshInterval * 1000
        if (intervalMs > 0) {
            intervalRef.current = setInterval(() => {
                checkAll()
            }, intervalMs)
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current)
            }
        }
    }, [settings.refreshInterval, checkAll])

    return {
        checking,
        lastCheckTime,
        progress,
        checkAll,
    }
}
