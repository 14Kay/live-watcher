import type { AppSettings } from "@/types"

// Next.js Rewrites 映射表
// next.config.ts 的 rewrites 在 dev 和 production 均生效
const REWRITE_MAP: Record<string, string> = {
    "api.live.bilibili.com": "/api/proxy/bilibili",
    "open.douyucdn.cn": "/api/proxy/douyu",
    "mp.huya.com": "/api/proxy/huya",
    "live.douyin.com": "/api/proxy/douyin",
}

// 公共 CORS 代理作为最终兜底
const PUBLIC_PROXIES = [
    "https://corsproxy.io/?url=",
    "https://api.allorigins.win/raw?url=",
]

// 单次请求超时时间（毫秒）
const REQUEST_TIMEOUT = 8000

/**
 * 带超时的 fetch
 */
async function fetchWithTimeout(url: string, init?: RequestInit, timeoutMs = REQUEST_TIMEOUT): Promise<Response> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
        const res = await fetch(url, { ...init, signal: controller.signal })
        return res
    } finally {
        clearTimeout(timer)
    }
}

/**
 * 创建代理请求函数
 * 策略：自定义代理 → Next.js Rewrites → 公共代理兜底
 * 所有请求带超时控制，失败自动降级
 */
export function createProxyFetch(settings: AppSettings): (url: string, init?: RequestInit) => Promise<Response> {
    return async (url: string, init?: RequestInit): Promise<Response> => {
        const errors: string[] = []

        // 策略1: 用户自定义代理（最高优先级）
        if (settings.customProxyUrl) {
            const proxyUrl = settings.customProxyUrl.endsWith("/")
                ? settings.customProxyUrl
                : settings.customProxyUrl + "/"
            try {
                const res = await fetchWithTimeout(`${proxyUrl}${encodeURIComponent(url)}`, init)
                if (res.ok) return res
                errors.push(`自定义代理返回 ${res.status}`)
            } catch (e) {
                errors.push(`自定义代理: ${e instanceof Error ? e.message : "失败"}`)
            }
        }

        // 策略2: Next.js Rewrites（dev + Vercel 部署均生效）
        const rewriteUrl = mapToRewritePath(url)
        if (rewriteUrl) {
            try {
                // Rewrites 要求保留 Headers（如 Cookie）
                const res = await fetchWithTimeout(rewriteUrl, init)
                if (res.ok) return res
                errors.push(`Rewrites 返回 ${res.status}`)
            } catch (e) {
                errors.push(`Rewrites: ${e instanceof Error ? e.message : "超时"}`)
            }
        }

        // 策略3: 公共 CORS 代理（逐个尝试）
        for (const proxy of PUBLIC_PROXIES) {
            try {
                // 公共代理不支持复杂 Header
                const res = await fetchWithTimeout(`${proxy}${encodeURIComponent(url)}`, undefined)
                if (res.ok) return res
                errors.push(`${proxy} 返回 ${res.status}`)
            } catch (e) {
                errors.push(`${proxy}: ${e instanceof Error ? e.message : "失败"}`)
                continue
            }
        }

        console.warn(`[proxy] 所有策略均失败:`, errors)
        throw new Error(`代理请求失败: ${errors[errors.length - 1]}`)
    }
}

/**
 * 将完整 URL 映射为 Next.js Rewrites 路径
 */
function mapToRewritePath(url: string): string | null {
    try {
        const parsed = new URL(url)
        const prefix = REWRITE_MAP[parsed.host]
        if (prefix) {
            return `${prefix}${parsed.pathname}${parsed.search}`
        }
    } catch {
        // URL 解析失败
    }
    return null
}

/**
 * 重置代理检测缓存（设置变更时调用）
 */
export function resetProxyCache(): void {
    // 保留接口兼容性
}
