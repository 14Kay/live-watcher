"use client"

import { useState, useEffect, useRef } from "react"
import { X, Link, Check, AlertCircle, ChevronDown } from "lucide-react"
import type { Platform, Group, Streamer } from "@/types"
import { parseStreamUrl } from "@/lib/platforms"
import { getPlatformAdapter } from "@/lib/platforms"

interface AddStreamerDialogProps {
    open: boolean
    groups: Group[]
    editingStreamer?: Streamer | null
    onClose: () => void
    onAdd: (platform: Platform, roomId: string, groupId: string) => void
    onUpdate: (id: string, updates: Partial<Streamer>) => void
    exists: (platform: Platform, roomId: string) => boolean
}

export default function AddStreamerDialog({
    open,
    groups,
    editingStreamer,
    onClose,
    onAdd,
    onUpdate,
    exists,
}: AddStreamerDialogProps) {
    const [url, setUrl] = useState("")
    const [groupId, setGroupId] = useState("")
    const [parsed, setParsed] = useState<{ platform: Platform; roomId: string } | null>(null)
    const [error, setError] = useState("")
    const [groupDropdownOpen, setGroupDropdownOpen] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    const isEditing = !!editingStreamer

    // 点击外部关闭下拉菜单
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setGroupDropdownOpen(false)
            }
        }
        if (groupDropdownOpen) {
            document.addEventListener("mousedown", handleClickOutside)
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside)
        }
    }, [groupDropdownOpen])

    // 编辑模式：预填数据
    useEffect(() => {
        if (editingStreamer) {
            const adapter = getPlatformAdapter(editingStreamer.platform)
            setUrl(`${adapter.displayName} - ${editingStreamer.roomId}`)
            setParsed({ platform: editingStreamer.platform, roomId: editingStreamer.roomId })
            setGroupId(editingStreamer.groupId)
            setError("")
        } else {
            setUrl("")
            setParsed(null)
            setGroupId("")
            setError("")
        }
    }, [editingStreamer, open])

    // 实时解析 URL
    useEffect(() => {
        if (isEditing) return
        if (!url.trim()) {
            setParsed(null)
            setError("")
            return
        }
        const result = parseStreamUrl(url.trim())
        if (result) {
            setParsed(result)
            if (exists(result.platform, result.roomId)) {
                setError("该主播已在监控列表中")
            } else {
                setError("")
            }
        } else {
            setParsed(null)
            setError("无法识别此链接，请使用 B站/斗鱼/虎牙/抖音的直播间链接")
        }
    }, [url, isEditing, exists])

    const handleSubmit = () => {
        if (isEditing && editingStreamer) {
            onUpdate(editingStreamer.id, { groupId })
            onClose()
            return
        }
        if (!parsed || error) return
        onAdd(parsed.platform, parsed.roomId, groupId)
        onClose()
    }

    if (!open) return null

    const selectedGroup = groups.find(g => g.id === groupId)

    return (
        <div className="dialog-overlay" onClick={onClose}>
            <div className="dialog" onClick={e => e.stopPropagation()}>
                <div className="dialog-header">
                    <h2>{isEditing ? "编辑主播" : "添加主播"}</h2>
                    <button className="btn-icon" onClick={onClose}>
                        <X size={18} />
                    </button>
                </div>

                <div className="dialog-body">
                    {/* URL 输入 */}
                    <div className="form-group">
                        <label className="form-label">直播间链接</label>
                        <div className="input-wrapper">
                            <Link size={16} className="input-icon" />
                            <input
                                type="text"
                                className="input"
                                placeholder="粘贴直播间链接，如 live.bilibili.com/123456"
                                value={url}
                                onChange={e => setUrl(e.target.value)}
                                disabled={isEditing}
                                autoFocus={!isEditing}
                            />
                            {parsed && !error && (
                                <Check size={16} className="input-status input-status--ok" />
                            )}
                        </div>

                        {/* 解析结果 */}
                        {parsed && !error && (
                            <div className="parse-result">
                                <span className="parse-result__platform" style={{
                                    backgroundColor: getPlatformAdapter(parsed.platform).color,
                                }}>
                                    {getPlatformAdapter(parsed.platform).displayName}
                                </span>
                                <span className="parse-result__room">房间号: {parsed.roomId}</span>
                            </div>
                        )}
                        {error && (
                            <div className="form-error">
                                <AlertCircle size={14} />
                                <span>{error}</span>
                            </div>
                        )}
                    </div>

                    {/* 分组选择 */}
                    <div className="form-group" style={{ position: "relative" }} ref={dropdownRef}>
                        <label className="form-label">分组（可选）</label>
                        <button
                            className="select-trigger"
                            onClick={() => setGroupDropdownOpen(!groupDropdownOpen)}
                        >
                            {selectedGroup ? (
                                <>
                                    <span
                                        className="filter-tab__dot"
                                        style={{ backgroundColor: selectedGroup.color }}
                                    />
                                    {selectedGroup.name}
                                </>
                            ) : (
                                <span className="select-placeholder">未分组</span>
                            )}
                            <ChevronDown size={16} />
                        </button>
                        {groupDropdownOpen && (
                            <div className="dropdown-menu dropdown-menu--select" style={{ width: "100%", zIndex: 301, position: "absolute", top: "100%", marginTop: "4px" }}>
                                <button
                                    className={`dropdown-item ${!groupId ? "dropdown-item--active" : ""}`}
                                    onClick={() => { setGroupId(""); setGroupDropdownOpen(false) }}
                                >
                                    未分组
                                </button>
                                {groups.map(g => (
                                    <button
                                        key={g.id}
                                        className={`dropdown-item ${groupId === g.id ? "dropdown-item--active" : ""}`}
                                        onClick={() => { setGroupId(g.id); setGroupDropdownOpen(false) }}
                                    >
                                        <span
                                            className="filter-tab__dot"
                                            style={{ backgroundColor: g.color }}
                                        />
                                        {g.name}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="dialog-footer">
                    <button className="btn-secondary" onClick={onClose}>取消</button>
                    <button
                        className="btn-primary"
                        onClick={handleSubmit}
                        disabled={!isEditing && (!parsed || !!error)}
                    >
                        {isEditing ? "保存" : "添加"}
                    </button>
                </div>
            </div>
        </div >
    )
}
