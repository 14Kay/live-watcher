"use client"

import { get, set, createStore } from "idb-keyval"
import type { Streamer, Group, AppSettings } from "@/types"
import { DEFAULT_SETTINGS } from "@/types"

// 创建独立的 IndexedDB store
const appStore = createStore("live-watcher-db", "app-store")

// ==================== 主播数据 ====================

export async function getStreamers(): Promise<Streamer[]> {
    const data = await get<Streamer[]>("streamers", appStore)
    return data ?? []
}

export async function saveStreamers(streamers: Streamer[]): Promise<void> {
    await set("streamers", streamers, appStore)
}

// ==================== 分组数据 ====================

export async function getGroups(): Promise<Group[]> {
    const data = await get<Group[]>("groups", appStore)
    return data ?? []
}

export async function saveGroups(groups: Group[]): Promise<void> {
    await set("groups", groups, appStore)
}

// ==================== 应用设置 ====================

export async function getSettings(): Promise<AppSettings> {
    const data = await get<AppSettings>("settings", appStore)
    return data ?? { ...DEFAULT_SETTINGS }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
    await set("settings", settings, appStore)
}

// ==================== 工具函数 ====================

// 生成唯一 ID
export function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}
