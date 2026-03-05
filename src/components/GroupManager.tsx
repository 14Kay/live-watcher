"use client"

import { useState } from "react"
import { X, Plus, Trash2, Palette } from "lucide-react"
import type { Group } from "@/types"

const PRESET_COLORS = [
    "#6366f1", "#ec4899", "#f59e0b", "#10b981",
    "#3b82f6", "#8b5cf6", "#ef4444", "#14b8a6",
    "#f97316", "#06b6d4", "#84cc16", "#a855f7",
]

interface GroupManagerProps {
    open: boolean
    groups: Group[]
    onClose: () => void
    onAdd: (name: string, color?: string) => void
    onRemove: (id: string) => void
    onUpdate: (id: string, updates: Partial<Group>) => void
}

export default function GroupManager({
    open,
    groups,
    onClose,
    onAdd,
    onRemove,
    onUpdate,
}: GroupManagerProps) {
    const [newName, setNewName] = useState("")
    const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0])
    const [editingId, setEditingId] = useState<string | null>(null)
    const [editName, setEditName] = useState("")

    const handleAdd = () => {
        const name = newName.trim()
        if (!name) return
        onAdd(name, selectedColor)
        setNewName("")
        setSelectedColor(PRESET_COLORS[(groups.length + 1) % PRESET_COLORS.length])
    }

    const handleStartEdit = (group: Group) => {
        setEditingId(group.id)
        setEditName(group.name)
    }

    const handleFinishEdit = (id: string) => {
        const name = editName.trim()
        if (name) {
            onUpdate(id, { name })
        }
        setEditingId(null)
    }

    if (!open) return null

    return (
        <div className="dialog-overlay" onClick={onClose}>
            <div className="dialog" onClick={e => e.stopPropagation()}>
                <div className="dialog-header">
                    <h2>管理分组</h2>
                    <button className="btn-icon" onClick={onClose}>
                        <X size={18} />
                    </button>
                </div>

                <div className="dialog-body">
                    {/* 新增分组 */}
                    <div className="form-group">
                        <label className="form-label">新建分组</label>
                        <div className="group-add-row">
                            <input
                                type="text"
                                className="input"
                                placeholder="分组名称"
                                value={newName}
                                onChange={e => setNewName(e.target.value)}
                                onKeyDown={e => e.key === "Enter" && handleAdd()}
                            />
                            <button className="btn-primary btn-primary--sm" onClick={handleAdd} disabled={!newName.trim()}>
                                <Plus size={14} />
                            </button>
                        </div>
                        {/* 颜色选择 */}
                        <div className="color-picker">
                            {PRESET_COLORS.map(color => (
                                <button
                                    key={color}
                                    className={`color-swatch ${selectedColor === color ? "color-swatch--active" : ""}`}
                                    style={{ backgroundColor: color }}
                                    onClick={() => setSelectedColor(color)}
                                />
                            ))}
                        </div>
                    </div>

                    {/* 分组列表 */}
                    <div className="form-group">
                        <label className="form-label">已有分组 ({groups.length})</label>
                        {groups.length === 0 ? (
                            <p className="form-hint">暂无分组，创建一个试试</p>
                        ) : (
                            <div className="group-list">
                                {groups.map(group => (
                                    <div key={group.id} className="group-item">
                                        <span
                                            className="group-item__dot"
                                            style={{ backgroundColor: group.color }}
                                        />
                                        {editingId === group.id ? (
                                            <input
                                                type="text"
                                                className="input input--inline"
                                                value={editName}
                                                onChange={e => setEditName(e.target.value)}
                                                onBlur={() => handleFinishEdit(group.id)}
                                                onKeyDown={e => e.key === "Enter" && handleFinishEdit(group.id)}
                                                autoFocus
                                            />
                                        ) : (
                                            <span
                                                className="group-item__name"
                                                onDoubleClick={() => handleStartEdit(group)}
                                            >
                                                {group.name}
                                            </span>
                                        )}
                                        <div className="group-item__actions">
                                            {/* 颜色切换 */}
                                            <div className="color-picker color-picker--inline">
                                                {PRESET_COLORS.slice(0, 6).map(color => (
                                                    <button
                                                        key={color}
                                                        className={`color-swatch color-swatch--sm ${group.color === color ? "color-swatch--active" : ""}`}
                                                        style={{ backgroundColor: color }}
                                                        onClick={() => onUpdate(group.id, { color })}
                                                    />
                                                ))}
                                            </div>
                                            <button
                                                className="btn-icon btn-icon--sm btn-icon--danger"
                                                onClick={() => onRemove(group.id)}
                                                title="删除分组"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>


            </div>
        </div>
    )
}
