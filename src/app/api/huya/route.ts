import { NextResponse } from "next/server"
import https from "https"

/**
 * 虎牙直播状态 API 路由
 *
 * 策略：服务端抓取虎牙直播间 HTML 页面，
 * 解析页面中内嵌的两个 JS 变量：
 *   - TT_ROOM_DATA  包含直播状态（state: "ON"/"OFF"/"REPLAY"）和直播标题
 *   - TT_PROFILE_INFO 包含主播昵称和头像
 *
 * 这两个变量均为单行纯 JSON 赋值，比多行 JS 对象的 hyPlayerConfig 更易解析。
 */
export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const roomId = searchParams.get("roomId")

    if (!roomId) {
        return NextResponse.json({ error: "Missing roomId" }, { status: 400 })
    }

    const host = "www.huya.com"
    const path = `/${roomId}`

    try {
        // 使用原生 https 模块，强制 IPv4，避免 fetch 的 IPv6 优先和连接重置问题
        const html = await new Promise<string>((resolve, reject) => {
            const req = https.request(
                {
                    hostname: host,
                    path: path,
                    method: "GET",
                    headers: {
                        "User-Agent":
                            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                        "Accept-Language": "zh-CN,zh;q=0.9",
                        "Accept-Encoding": "identity",
                        Connection: "close",
                    },
                    timeout: 10000,
                    family: 4, // 强制 IPv4
                },
                (res) => {
                    const chunks: Buffer[] = []
                    res.on("data", (chunk: Buffer) => chunks.push(chunk))
                    res.on("end", () => {
                        if (res.statusCode !== 200) {
                            return reject(
                                new Error(`HTTP ${res.statusCode}`)
                            )
                        }
                        resolve(Buffer.concat(chunks).toString("utf-8"))
                    })
                }
            )

            req.on("error", (e) => reject(e))
            req.on("timeout", () => {
                req.destroy()
                reject(new Error("Request Timeout"))
            })
            req.end()
        })

        // 解析 TT_ROOM_DATA：包含直播状态和直播标题
        // 格式：var TT_ROOM_DATA = {...};
        const roomDataMatch = html.match(/var TT_ROOM_DATA\s*=\s*(\{[^\n]+\});/)
        if (!roomDataMatch) {
            return NextResponse.json(
                { error: "无法从页面提取 TT_ROOM_DATA，房间号可能无效" },
                { status: 404 }
            )
        }

        let roomData: Record<string, unknown>
        try {
            roomData = JSON.parse(roomDataMatch[1])
        } catch {
            return NextResponse.json(
                { error: "解析 TT_ROOM_DATA JSON 失败" },
                { status: 500 }
            )
        }

        // 解析 TT_PROFILE_INFO：包含昵称和头像
        // 格式：var TT_PROFILE_INFO = {...};
        let nick = `虎牙房间 ${roomId}`
        let avatar = ""

        const profileMatch = html.match(/var TT_PROFILE_INFO\s*=\s*(\{[^\n]+\});/)
        if (profileMatch) {
            try {
                const profileData = JSON.parse(profileMatch[1]) as Record<string, unknown>
                nick = (profileData.nick as string) || nick
                avatar = (profileData.avatar as string) || ""
            } catch {
                // 主播信息解析失败时使用默认昵称
            }
        }

        // state: "ON"=直播中, "OFF"=未开播, "REPLAY"=轮播
        const state = roomData.state as string | undefined

        return NextResponse.json({
            code: 200,
            data: {
                liveStatus: state === "ON" ? "ON" : state === "REPLAY" ? "REPLAY" : "OFF",
                nick,
                avatar,
                introduction: (roomData.introduction as string) || "",
            },
        })
    } catch (error) {
        return NextResponse.json(
            {
                error: "Failed to fetch from Huya",
                message: error instanceof Error ? error.message : String(error),
            },
            { status: 500 }
        )
    }
}
