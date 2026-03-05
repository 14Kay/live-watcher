"use client"

import { useState } from "react"
import {
    ExternalLink,
    Trash2,
    Edit3,
    MoreVertical,
    Tv,
    AlertCircle,
    HelpCircle,
} from "lucide-react"
import type { Streamer, Group } from "@/types"
import { getPlatformAdapter } from "@/lib/platforms"

interface StreamerCardProps {
    streamer: Streamer
    group?: Group
    onEdit: (streamer: Streamer) => void
    onRemove: (id: string) => void
}

// 平台 URL 模板
function getStreamUrl(platform: string, roomId: string): string {
    const urls: Record<string, string> = {
        bilibili: `https://live.bilibili.com/${roomId}`,
        douyu: `https://www.douyu.com/${roomId}`,
        huya: `https://www.huya.com/${roomId}`,
        douyin: `https://live.douyin.com/${roomId}`,
    }
    return urls[platform] || "#"
}

export default function StreamerCard({
    streamer,
    group,
    onEdit,
    onRemove,
}: StreamerCardProps) {
    const [menuOpen, setMenuOpen] = useState(false)
    const adapter = getPlatformAdapter(streamer.platform)
    const isLive = streamer.liveStatus === "live"
    const isError = streamer.liveStatus === "error"
    const isUnknown = streamer.liveStatus === "unknown"

    // 状态文案和样式
    const statusConfig = {
        live: { text: "直播中", className: "status-live" },
        offline: { text: "未开播", className: "status-offline" },
        replay: { text: "轮播中", className: "status-replay" },
        error: { text: "检查失败", className: "status-error" },
        unknown: { text: "未检查", className: "status-unknown" },
    }
    const status = statusConfig[streamer.liveStatus]

    return (
        <div className={`streamer-card ${isLive ? "streamer-card--live" : ""}`}>
            {/* 左侧：头像与状态指示 */}
            <a
                href={getStreamUrl(streamer.platform, streamer.roomId)}
                target="_blank"
                rel="noopener noreferrer"
                className="streamer-card__avatar-wrapper"
                title="打开直播间"
            >
                {streamer.avatar ? (
                    <img
                        src={streamer.avatar}
                        alt={streamer.nickname}
                        className={`streamer-card__avatar ${isLive ? "avatar--live" : ""}`}
                        referrerPolicy="no-referrer"
                    />
                ) : (
                    <div className={`streamer-card__avatar streamer-card__avatar--placeholder ${isLive ? "avatar--live" : ""}`}>
                        {isError ? <AlertCircle size={28} /> :
                            isUnknown ? <HelpCircle size={28} /> :
                                <Tv size={28} />}
                    </div>
                )}
                {/* 状态点重构为头像的右下角角标 */}
                <div className={`streamer-card__status-dot ${status.className}`}>
                    {isLive && <span className="pulse-ring" />}
                </div>
            </a>

            {/* 右侧：信息与骨架 */}
            <div className="streamer-card__content">
                <div className="streamer-card__header">
                    <h3 className="streamer-card__name" title={streamer.nickname}>{streamer.nickname || streamer.roomId}</h3>
                    <span
                        className="streamer-card__platform-badge"
                        style={{ backgroundColor: adapter.color }}
                    >
                        {adapter.displayName}
                    </span>
                </div>

                {/* 强制占位的高度标题，保证没有标题时卡片不会显得太矮或结构塌陷 */}
                <p className="streamer-card__title" title={streamer.liveTitle || ""}>
                    {isLive && streamer.liveTitle ? streamer.liveTitle : (isError ? "获取信息失败" : (isUnknown ? "等待检查中..." : "暂无直播信息"))}
                </p>

                <div className="streamer-card__footer">
                    <p className={`streamer-card__status ${status.className}`}>
                        {status.text}
                    </p>
                    {group && (
                        <span
                            className="streamer-card__group-tag"
                            style={{ backgroundColor: group.color + "20", color: group.color }}
                        >
                            {group.name}
                        </span>
                    )}
                </div>
            </div>

            {/* 顶层绝对定位的 hover 操作区域 */}
            <div className="streamer-card__actions">
                <div className="dropdown-wrapper">
                    <button
                        className="btn-icon btn-icon--sm"
                        onClick={() => setMenuOpen(!menuOpen)}
                        title="更多操作"
                    >
                        <MoreVertical size={14} />
                    </button>
                    {menuOpen && (
                        <>
                            <div className="dropdown-overlay" onClick={() => setMenuOpen(false)} />
                            <div className="dropdown-menu">
                                <button
                                    className="dropdown-item"
                                    onClick={() => { onEdit(streamer); setMenuOpen(false) }}
                                >
                                    <Edit3 size={14} />
                                    <span>编辑</span>
                                </button>
                                <button
                                    className="dropdown-item dropdown-item--danger"
                                    onClick={() => { onRemove(streamer.id); setMenuOpen(false) }}
                                >
                                    <Trash2 size={14} />
                                    <span>删除</span>
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}
