"use client"

import { Radio, Plus, Eye } from "lucide-react"

interface EmptyStateProps {
    hasStreamers: boolean
    showOffline: boolean
    onOpenAdd: () => void
    onShowOffline: () => void
}

export default function EmptyState({
    hasStreamers,
    showOffline,
    onOpenAdd,
    onShowOffline,
}: EmptyStateProps) {
    // 有主播但全部未开播
    if (hasStreamers && !showOffline) {
        return (
            <div className="empty-state">
                <div className="empty-state__icon">
                    <Radio size={48} strokeWidth={1.2} />
                </div>
                <h2 className="empty-state__title">当前没有主播在直播</h2>
                <p className="empty-state__desc">
                    你关注的主播们暂时都没有开播，稍后再来看看吧
                </p>
                <button className="btn-secondary" onClick={onShowOffline}>
                    <Eye size={16} />
                    <span>查看全部主播</span>
                </button>
            </div>
        )
    }

    // 没有任何主播
    return (
        <div className="empty-state">
            <div className="empty-state__icon">
                <Radio size={48} strokeWidth={1.2} />
            </div>
            <h2 className="empty-state__title">开始监控你的主播</h2>
            <p className="empty-state__desc">
                粘贴 B站、斗鱼、虎牙或抖音的直播间链接，即可添加监控
            </p>
            <button className="btn-primary" onClick={onOpenAdd}>
                <Plus size={16} />
                <span>添加第一个主播</span>
            </button>
        </div>
    )
}
