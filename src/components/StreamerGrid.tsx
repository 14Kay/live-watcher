"use client"

import { useState, useMemo } from "react"
import { Filter, Eye, EyeOff } from "lucide-react"
import type { Streamer, Group } from "@/types"
import StreamerCard from "./StreamerCard"
import EmptyState from "./EmptyState"

interface StreamerGridProps {
    streamers: Streamer[]
    groups: Group[]
    showOffline: boolean
    onToggleOffline: (show: boolean) => void
    onEdit: (streamer: Streamer) => void
    onRemove: (id: string) => void
    onOpenAdd: () => void
}

export default function StreamerGrid({
    streamers,
    groups,
    showOffline,
    onToggleOffline,
    onEdit,
    onRemove,
    onOpenAdd,
}: StreamerGridProps) {
    const [activeGroup, setActiveGroup] = useState<string>("all")

    // 分组映射
    const groupMap = useMemo(() => {
        const map = new Map<string, Group>()
        groups.forEach(g => map.set(g.id, g))
        return map
    }, [groups])

    // 筛选逻辑
    const filteredStreamers = useMemo(() => {
        let list = streamers

        // 按分组筛选
        if (activeGroup !== "all") {
            list = list.filter(s => s.groupId === activeGroup)
        }

        // 是否显示未开播
        if (!showOffline) {
            list = list.filter(s => s.liveStatus === "live" || s.liveStatus === "replay")
        }

        // 排序：在播优先，然后按 order
        return list.sort((a, b) => {
            const aLive = a.liveStatus === "live" ? 0 : 1
            const bLive = b.liveStatus === "live" ? 0 : 1
            if (aLive !== bLive) return aLive - bLive
            return a.order - b.order
        })
    }, [streamers, activeGroup, showOffline])

    // 统计在播数量
    const liveCount = streamers.filter(s => s.liveStatus === "live").length

    return (
        <main className="main-content">
            {/* 筛选栏 */}
            <div className="filter-bar">
                <div className="filter-tabs">
                    <button
                        className={`filter-tab ${activeGroup === "all" ? "filter-tab--active" : ""}`}
                        onClick={() => setActiveGroup("all")}
                    >
                        全部
                        {liveCount > 0 && (
                            <span className="filter-tab__badge">{liveCount}</span>
                        )}
                    </button>
                    {groups.map(group => {
                        const groupLive = streamers.filter(
                            s => s.groupId === group.id && s.liveStatus === "live"
                        ).length
                        return (
                            <button
                                key={group.id}
                                className={`filter-tab ${activeGroup === group.id ? "filter-tab--active" : ""}`}
                                onClick={() => setActiveGroup(group.id)}
                                style={activeGroup === group.id ? undefined : { backgroundColor: group.color + "15" }}
                            >
                                <span
                                    className="filter-tab__dot"
                                    style={{ backgroundColor: group.color }}
                                />
                                {group.name}
                                {groupLive > 0 && (
                                    <span className="filter-tab__badge">{groupLive}</span>
                                )}
                            </button>
                        )
                    })}
                </div>

                <button
                    className="btn-icon"
                    onClick={() => onToggleOffline(!showOffline)}
                    title={showOffline ? "隐藏未开播" : "显示未开播"}
                >
                    {showOffline ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
            </div>

            {/* 主播网格 */}
            {filteredStreamers.length > 0 ? (
                <div className="streamer-grid">
                    {filteredStreamers.map(streamer => (
                        <StreamerCard
                            key={streamer.id}
                            streamer={streamer}
                            group={groupMap.get(streamer.groupId)}
                            onEdit={onEdit}
                            onRemove={onRemove}
                        />
                    ))}
                </div>
            ) : (
                <EmptyState
                    hasStreamers={streamers.length > 0}
                    showOffline={showOffline}
                    onOpenAdd={onOpenAdd}
                    onShowOffline={() => onToggleOffline(true)}
                />
            )}
        </main>
    )
}
