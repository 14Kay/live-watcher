"use client"

import { useState } from "react"
import {
    Radio,
    Plus,
    Settings,
    Sun,
    Moon,
    Monitor,
    RefreshCw,
    Loader2,
} from "lucide-react"
import type { AppSettings } from "@/types"

interface HeaderProps {
    settings: AppSettings
    checking: boolean
    onCycleTheme: () => void
    onOpenAdd: () => void
    onOpenSettings: () => void
    onRefresh: () => void
}

export default function Header({
    settings,
    checking,
    onCycleTheme,
    onOpenAdd,
    onOpenSettings,
    onRefresh,
}: HeaderProps) {
    const [refreshSpin, setRefreshSpin] = useState(false)

    const handleRefresh = () => {
        setRefreshSpin(true)
        onRefresh()
        setTimeout(() => setRefreshSpin(false), 1000)
    }

    // 主题图标
    const ThemeIcon = settings.theme === "light" ? Sun
        : settings.theme === "dark" ? Moon
            : Monitor

    return (
        <header className="header">
            <div className="header-inner">
                {/* Logo */}
                <div className="header-brand">
                    <Radio className="header-logo-icon" size={24} />
                    <h1 className="header-title">Live Watcher</h1>
                </div>

                {/* 操作按钮 */}
                <div className="header-actions">
                    <button
                        className="btn-icon"
                        onClick={handleRefresh}
                        disabled={checking}
                        title="立即刷新"
                    >
                        {checking ? (
                            <Loader2 size={18} className="spin" />
                        ) : (
                            <RefreshCw size={18} className={refreshSpin ? "spin" : ""} />
                        )}
                    </button>
                    <button
                        className="btn-icon"
                        onClick={onCycleTheme}
                        title={`主题: ${settings.theme}`}
                    >
                        <ThemeIcon size={18} />
                    </button>
                    <button
                        className="btn-icon"
                        onClick={onOpenSettings}
                        title="设置"
                    >
                        <Settings size={18} />
                    </button>
                    <button
                        className="btn-primary"
                        onClick={onOpenAdd}
                    >
                        <Plus size={16} />
                        <span>添加主播</span>
                    </button>
                </div>
            </div>
        </header>
    )
}
