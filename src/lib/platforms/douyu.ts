import type { PlatformAdapter, LiveStatus } from "@/types"

// 斗鱼直播平台适配器
const douyu: PlatformAdapter = {
    platform: "douyu",
    displayName: "斗鱼",
    color: "#ff5d23",

    parseUrl(url: string): string | null {
        // 匹配以下格式:
        // https://www.douyu.com/123456
        // www.douyu.com/topic/xxx?rid=123456
        // https://www.douyu.com/username (用户名房间)
        const patterns = [
            /douyu\.com\/(\d+)/,
            /douyu\.com\/topic\/\w+\?rid=(\d+)/,
        ]
        for (const pattern of patterns) {
            const match = url.match(pattern)
            if (match) return match[1]
        }
        // 用户名格式的房间（非纯数字路径）
        const nameMatch = url.match(/douyu\.com\/([a-zA-Z]\w+)/)
        if (nameMatch) return nameMatch[1]
        return null
    },

    async fetchStatus(roomId, proxyFetch) {
        const url = `https://open.douyucdn.cn/api/RoomApi/room/${roomId}`
        const res = await proxyFetch(url)
        const json = await res.json()

        if (json.error !== 0) {
            throw new Error(json.data || "斗鱼 API 返回错误")
        }

        const data = json.data
        // room_status: "1"=在播, "2"=未播
        const statusMap: Record<string, LiveStatus> = {
            "1": "live",
            "2": "offline",
        }

        return {
            liveStatus: statusMap[String(data.room_status)] ?? "unknown",
            nickname: data.owner_name || `斗鱼房间 ${roomId}`,
            avatar: data.avatar || "",
            liveTitle: data.room_name || "",
        }
    },
}

export default douyu
