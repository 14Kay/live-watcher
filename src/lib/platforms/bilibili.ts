import type { PlatformAdapter, LiveStatus } from "@/types"

// B站直播平台适配器
const bilibili: PlatformAdapter = {
    platform: "bilibili",
    displayName: "哔哩哔哩",
    color: "#00a1d6",

    parseUrl(url: string): string | null {
        // 匹配以下格式:
        // https://live.bilibili.com/123456
        // live.bilibili.com/123456?xxx
        // https://b23.tv/xxxxx (短链接暂不支持自动解析)
        const patterns = [
            /live\.bilibili\.com\/(\d+)/,
        ]
        for (const pattern of patterns) {
            const match = url.match(pattern)
            if (match) return match[1]
        }
        return null
    },

    async fetchStatus(roomId, proxyFetch) {
        // 使用专用的服务端 API 路由，避免代理网络特征被 WAF 拦截
        const url = `/api/bilibili?roomId=${roomId}`
        const res = await fetch(url)
        const json = await res.json()

        if (json.code !== 0) {
            throw new Error(json.message || "B站 API 返回错误")
        }

        const data = json.data
        // live_status: 0=未开播, 1=直播中, 2=轮播中
        const statusMap: Record<number, LiveStatus> = {
            0: "offline",
            1: "live",
            2: "replay",
        }

        return {
            liveStatus: statusMap[data.live_status] ?? "unknown",
            nickname: data.nickname || data.title || `B站房间 ${roomId}`,
            avatar: data.avatar || "",
            liveTitle: data.title || "",
        }
    },
}

export default bilibili
