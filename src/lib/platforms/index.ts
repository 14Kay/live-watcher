import type { Platform, PlatformAdapter } from "@/types"
import bilibili from "./bilibili"
import douyu from "./douyu"
import huya from "./huya"
import douyin from "./douyin"

// 平台注册表
const platformRegistry: Record<Platform, PlatformAdapter> = {
    bilibili,
    douyu,
    huya,
    douyin,
}

/**
 * 获取所有已注册的平台适配器
 */
export function getAllPlatforms(): PlatformAdapter[] {
    return Object.values(platformRegistry)
}

/**
 * 根据平台标识获取适配器
 */
export function getPlatformAdapter(platform: Platform): PlatformAdapter {
    return platformRegistry[platform]
}

/**
 * 从 URL 自动识别平台并解析房间号
 */
export function parseStreamUrl(url: string): {
    platform: Platform
    roomId: string
} | null {
    for (const adapter of Object.values(platformRegistry)) {
        const roomId = adapter.parseUrl(url)
        if (roomId) {
            return { platform: adapter.platform, roomId }
        }
    }
    return null
}
