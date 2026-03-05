"use client"

import { useState } from "react"
import type { Streamer } from "@/types"
import { useStreamers } from "@/hooks/useStreamers"
import { useGroups } from "@/hooks/useGroups"
import { useTheme } from "@/hooks/useTheme"
import { useLiveStatus } from "@/hooks/useLiveStatus"
import Header from "@/components/Header"
import StreamerGrid from "@/components/StreamerGrid"
import AddStreamerDialog from "@/components/AddStreamerDialog"
import SettingsDialog from "@/components/SettingsDialog"
import GroupManager from "@/components/GroupManager"

export default function Home() {
  const { streamers, loading, addStreamer, removeStreamer, updateStreamer, updateStatuses, exists } = useStreamers()
  const { groups, addGroup, removeGroup, updateGroup } = useGroups()
  const { settings, settingsLoaded, updateSettings, cycleTheme } = useTheme()

  // 弹窗状态
  const [addOpen, setAddOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [groupsOpen, setGroupsOpen] = useState(false)
  const [editingStreamer, setEditingStreamer] = useState<Streamer | null>(null)

  // 直播状态轮询
  const { checking, lastCheckTime, progress, checkAll } = useLiveStatus(
    streamers,
    settings,
    updateStatuses,
  )

  // 编辑主播
  const handleEdit = (streamer: Streamer) => {
    setEditingStreamer(streamer)
    setAddOpen(true)
  }

  // 关闭添加弹窗
  const handleCloseAdd = () => {
    setAddOpen(false)
    setEditingStreamer(null)
  }

  // 等待数据加载
  if (loading || !settingsLoaded) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <p>正在加载...</p>
      </div>
    )
  }

  return (
    <>
      <Header
        settings={settings}
        checking={checking}
        onCycleTheme={cycleTheme}
        onOpenAdd={() => setAddOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onRefresh={checkAll}
      />

      {/* 状态栏 */}
      {checking && (
        <div className="status-bar">
          <div className="status-bar__progress" style={{
            width: `${progress.total > 0 ? (progress.done / progress.total) * 100 : 0}%`,
          }} />
          <span className="status-bar__text">
            正在检查... ({progress.done}/{progress.total})
          </span>
        </div>
      )}

      <StreamerGrid
        streamers={streamers}
        groups={groups}
        showOffline={settings.showOffline}
        onToggleOffline={show => updateSettings({ showOffline: show })}
        onEdit={handleEdit}
        onRemove={removeStreamer}
        onOpenAdd={() => setAddOpen(true)}
      />

      {/* 底部信息 */}
      {lastCheckTime > 0 && !checking && (
        <footer className="footer-info">
          上次检查: {new Date(lastCheckTime).toLocaleTimeString()} · 每 {settings.refreshInterval} 秒自动刷新
        </footer>
      )}

      {/* 弹窗 */}
      <AddStreamerDialog
        open={addOpen}
        groups={groups}
        editingStreamer={editingStreamer}
        onClose={handleCloseAdd}
        onAdd={addStreamer}
        onUpdate={updateStreamer}
        exists={exists}
      />
      <SettingsDialog
        open={settingsOpen}
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onUpdate={updateSettings}
        onOpenGroups={() => setGroupsOpen(true)}
      />
      <GroupManager
        open={groupsOpen}
        groups={groups}
        onClose={() => setGroupsOpen(false)}
        onAdd={addGroup}
        onRemove={removeGroup}
        onUpdate={updateGroup}
      />
    </>
  )
}
