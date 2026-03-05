"use client"

import { useState, useEffect, useCallback } from "react"
import type { Streamer, Platform, LiveStatus } from "@/types"
import { getStreamers, saveStreamers, generateId } from "@/lib/db"

/**
 * 主播数据管理 Hook
 * 提供主播的增删改查和数据持久化
 */
export function useStreamers() {
    const [streamers, setStreamers] = useState<Streamer[]>([])
    const [loading, setLoading] = useState(true)

    // 从 IndexedDB 加载数据
    useEffect(() => {
        getStreamers()
            .then(data => {
                setStreamers(data)
                setLoading(false)
            })
            .catch(() => setLoading(false))
    }, [])

    // 数据变更时持久化
    const persist = useCallback((next: Streamer[]) => {
        setStreamers(next)
        saveStreamers(next)
    }, [])

    // 添加主播
    const addStreamer = useCallback((
        platform: Platform,
        roomId: string,
        groupId: string = ""
    ): Streamer => {
        const newStreamer: Streamer = {
            id: generateId(),
            platform,
            roomId,
            nickname: `${platform} - ${roomId}`,
            avatar: "",
            liveStatus: "unknown",
            liveTitle: "",
            groupId,
            lastChecked: 0,
            createdAt: Date.now(),
            order: streamers.length,
        }
        persist([...streamers, newStreamer])
        return newStreamer
    }, [streamers, persist])

    // 删除主播
    const removeStreamer = useCallback((id: string) => {
        persist(streamers.filter(s => s.id !== id))
    }, [streamers, persist])

    // 更新主播信息
    const updateStreamer = useCallback((id: string, updates: Partial<Streamer>) => {
        persist(streamers.map(s => s.id === id ? { ...s, ...updates } : s))
    }, [streamers, persist])

    // 批量更新直播状态（使用函数式更新，避免闭包状态覆盖）
    const updateStatuses = useCallback((updates: Array<{
        id: string
        liveStatus: LiveStatus
        nickname?: string
        avatar?: string
        liveTitle?: string
    }>) => {
        setStreamers(prevStreamers => {
            const updateMap = new Map(updates.map(u => [u.id, u]))
            const next = prevStreamers.map(s => {
                const update = updateMap.get(s.id)
                if (!update) return s
                return {
                    ...s,
                    liveStatus: update.liveStatus,
                    nickname: update.nickname || s.nickname,
                    avatar: update.avatar || s.avatar,
                    liveTitle: update.liveTitle ?? s.liveTitle,
                    lastChecked: Date.now(),
                }
            })
            // 异步保存到 DB
            saveStreamers(next)
            return next
        })
    }, [])

    // 检查房间是否已存在
    const exists = useCallback((platform: Platform, roomId: string): boolean => {
        return streamers.some(s => s.platform === platform && s.roomId === roomId)
    }, [streamers])

    return {
        streamers,
        loading,
        addStreamer,
        removeStreamer,
        updateStreamer,
        updateStatuses,
        exists,
    }
}
