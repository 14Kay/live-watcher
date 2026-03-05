"use client"

import { X, Globe, Clock, FolderOpen, Info } from "lucide-react"
import type { AppSettings } from "@/types"
import { resetProxyCache } from "@/lib/proxy"

interface SettingsDialogProps {
    open: boolean
    settings: AppSettings
    onClose: () => void
    onUpdate: (updates: Partial<AppSettings>) => void
    onOpenGroups: () => void
}

const INTERVAL_OPTIONS = [
    { value: 30, label: "30 秒" },
    { value: 60, label: "1 分钟" },
    { value: 120, label: "2 分钟" },
    { value: 300, label: "5 分钟" },
    { value: 600, label: "10 分钟" },
]

export default function SettingsDialog({
    open,
    settings,
    onClose,
    onUpdate,
    onOpenGroups,
}: SettingsDialogProps) {
    if (!open) return null

    return (
        <div className="dialog-overlay" onClick={onClose}>
            <div className="dialog" onClick={e => e.stopPropagation()}>
                <div className="dialog-header">
                    <h2>设置</h2>
                    <button className="btn-icon" onClick={onClose}>
                        <X size={18} />
                    </button>
                </div>

                <div className="dialog-body">
                    {/* 代理设置 */}
                    <div className="form-group">
                        <label className="form-label">
                            <Globe size={16} />
                            CORS 代理
                        </label>
                        <p className="form-hint">
                            <Info size={12} style={{ display: "inline", verticalAlign: "middle" }} />{" "}
                            系统会自动选择可用的代理策略：部署到 Vercel 后优先使用 Vercel 代理，本地开发时自动降级到公共代理。
                        </p>
                        <input
                            type="text"
                            className="input"
                            placeholder="可选：填入自定义代理地址（如 https://your-proxy.workers.dev/?url=）"
                            value={settings.customProxyUrl}
                            onChange={e => {
                                onUpdate({ customProxyUrl: e.target.value })
                                resetProxyCache()
                            }}
                        />
                    </div>

                    {/* 刷新间隔 */}
                    <div className="form-group">
                        <label className="form-label">
                            <Clock size={16} />
                            自动刷新间隔
                        </label>
                        <div className="select-grid">
                            {INTERVAL_OPTIONS.map(opt => (
                                <button
                                    key={opt.value}
                                    className={`select-chip ${settings.refreshInterval === opt.value ? "select-chip--active" : ""}`}
                                    onClick={() => onUpdate({ refreshInterval: opt.value })}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* 分组管理入口 */}
                    <div className="form-group">
                        <button className="btn-secondary btn-block" onClick={() => { onClose(); onOpenGroups() }}>
                            <FolderOpen size={16} />
                            <span>管理分组</span>
                        </button>
                    </div>
                </div>


            </div>
        </div>
    )
}
