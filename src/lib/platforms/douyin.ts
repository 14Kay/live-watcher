import type { PlatformAdapter, LiveStatus } from "@/types"

// 抖音直播平台适配器
const douyin: PlatformAdapter = {
    platform: "douyin",
    displayName: "抖音",
    color: "#000000",

    parseUrl(url: string): string | null {
        // 匹配以下格式:
        // https://live.douyin.com/123456
        // https://www.douyin.com/follow/live/123456
        const patterns = [
            /live\.douyin\.com\/(\d+)/,
            /douyin\.com\/follow\/live\/(\d+)/,
        ]
        for (const pattern of patterns) {
            const match = url.match(pattern)
            if (match) return match[1]
        }
        return null
    },

    async fetchStatus(roomId, proxyFetch) {
        // 使用专用的服务端 API 路由跳过浏览器的 Cookie 设置限制
        const url = `/api/douyin?roomId=${roomId}`
        try {
            // 这是同源 API，可以直接 fetch 而不用 proxyFetch
            const res = await fetch(url)
            const json = await res.json()

            if (json.status_code !== 0) {
                throw new Error("抖音 API 返回错误")
            }

            const roomData = json.data?.data?.[0]
            if (!roomData) {
                return {
                    liveStatus: "offline" as LiveStatus,
                    nickname: `抖音房间 ${roomId}`,
                    avatar: "",
                    liveTitle: "",
                }
            }

            // status: 2=直播中, 4=未开播
            const liveStatus: LiveStatus =
                roomData.status === 2 ? "live" : "offline"

            return {
                liveStatus,
                nickname: roomData.owner?.nickname || `抖音房间 ${roomId}`,
                avatar: roomData.owner?.avatar_thumb?.url_list?.[0] || "",
                liveTitle: roomData.title || "",
            }
        } catch {
            // 抖音接口可能不稳定，返回 unknown 状态
            return {
                liveStatus: "unknown" as LiveStatus,
                nickname: `抖音房间 ${roomId}`,
                avatar: "",
                liveTitle: "",
            }
        }
    },
}

export default douyin
