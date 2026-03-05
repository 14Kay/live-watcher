"use client"

import { useState, useEffect, useCallback } from "react"
import type { Group } from "@/types"
import { getGroups, saveGroups, generateId } from "@/lib/db"

// 预设的分组颜色
const GROUP_COLORS = [
    "#6366f1", "#ec4899", "#f59e0b", "#10b981",
    "#3b82f6", "#8b5cf6", "#ef4444", "#14b8a6",
]

/**
 * 分组管理 Hook
 */
export function useGroups() {
    const [groups, setGroups] = useState<Group[]>([])
    const [loading, setLoading] = useState(true)

    // 从 IndexedDB 加载数据
    useEffect(() => {
        getGroups()
            .then(data => {
                setGroups(data)
                setLoading(false)
            })
            .catch(() => setLoading(false))
    }, [])

    // 持久化
    const persist = useCallback((next: Group[]) => {
        setGroups(next)
        saveGroups(next)
    }, [])

    // 添加分组
    const addGroup = useCallback((name: string, color?: string): Group => {
        const newGroup: Group = {
            id: generateId(),
            name,
            color: color || GROUP_COLORS[groups.length % GROUP_COLORS.length],
            order: groups.length,
        }
        persist([...groups, newGroup])
        return newGroup
    }, [groups, persist])

    // 删除分组
    const removeGroup = useCallback((id: string) => {
        persist(groups.filter(g => g.id !== id))
    }, [groups, persist])

    // 更新分组
    const updateGroup = useCallback((id: string, updates: Partial<Group>) => {
        persist(groups.map(g => g.id === id ? { ...g, ...updates } : g))
    }, [groups, persist])

    return {
        groups,
        loading,
        addGroup,
        removeGroup,
        updateGroup,
    }
}
