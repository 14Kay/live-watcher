import type { PlatformAdapter, LiveStatus } from "@/types"

// 虎牙直播平台适配器
const huya: PlatformAdapter = {
    platform: "huya",
    displayName: "虎牙",
    color: "#f8a20e",

    parseUrl(url: string): string | null {
        // 匹配以下格式:
        // https://www.huya.com/username
        // https://www.huya.com/123456
        const match = url.match(/huya\.com\/([a-zA-Z0-9_]+)/)
        if (match) return match[1]
        return null
    },

    async fetchStatus(roomId, _proxyFetch) {
        // 通过服务端路由抓取虎牙直播间页面数据
        // 解析页面中内嵌的 hyPlayerConfig JSON 以获取直播状态
        const url = `/api/huya?roomId=${roomId}`
        const res = await fetch(url)
        const json = await res.json()

        if (json.code !== 200) {
            throw new Error(json.error || "虎牙 API 返回错误")
        }

        const data = json.data
        // liveStatus: "ON"=直播中, "OFF"=未开播, "REPLAY"=轮播
        const liveStatus: LiveStatus =
            data.liveStatus === "ON" ? "live" :
                data.liveStatus === "OFF" ? "offline" :
                    data.liveStatus === "REPLAY" ? "replay" : "unknown"

        return {
            liveStatus,
            nickname: data.nick || `虎牙房间 ${roomId}`,
            avatar: data.avatar180 || data.avatar || "",
            liveTitle: data.introduction || data.roomName || "",
        }
    },
}

export default huya
