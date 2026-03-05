// 支持的直播平台
export type Platform = "bilibili" | "douyu" | "huya" | "douyin"

// 直播状态
export type LiveStatus = "live" | "offline" | "replay" | "unknown" | "error"

// 主播实体
export interface Streamer {
    id: string
    platform: Platform
    roomId: string
    nickname: string
    avatar: string
    liveStatus: LiveStatus
    liveTitle: string
    groupId: string
    lastChecked: number
    createdAt: number
    order: number
}

// 分组实体
export interface Group {
    id: string
    name: string
    color: string
    order: number
}

// 应用设置
export interface AppSettings {
    customProxyUrl: string
    refreshInterval: number
    theme: "system" | "light" | "dark"
    showOffline: boolean
}

// 默认设置
export const DEFAULT_SETTINGS: AppSettings = {
    customProxyUrl: "",
    refreshInterval: 60,
    theme: "system",
    showOffline: false,
}

// 平台适配器接口
export interface PlatformAdapter {
    // 平台标识
    platform: Platform
    // 平台显示名称
    displayName: string
    // 平台主题色
    color: string
    // 解析 URL，返回房间号
    parseUrl: (url: string) => string | null
    // 获取直播状态
    fetchStatus: (
        roomId: string,
        proxyFetch: (url: string, init?: RequestInit) => Promise<Response>
    ) => Promise<{
        liveStatus: LiveStatus
        nickname: string
        avatar: string
        liveTitle: string
    }>
}

export type ProxyFetchFn = (url: string, init?: RequestInit) => Promise<Response>
