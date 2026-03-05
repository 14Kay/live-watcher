import { NextResponse } from "next/server"

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const roomId = searchParams.get("roomId")

    if (!roomId) {
        return NextResponse.json({ error: "Missing roomId" }, { status: 400 })
    }

    try {
        // 请求房间基本信息
        const roomRes = await fetch(`https://api.live.bilibili.com/room/v1/Room/get_info?room_id=${roomId}`, {
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
            },
            cache: 'no-store'
        })
        const roomJson = await roomRes.json()

        if (roomJson.code !== 0) {
            return NextResponse.json(roomJson)
        }

        const data = roomJson.data
        let nickname = ""
        let avatar = ""

        // 请求主播用户信息
        if (data?.uid) {
            try {
                const userRes = await fetch(`https://api.live.bilibili.com/live_user/v1/Master/info?uid=${data.uid}`, {
                    headers: {
                        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
                    },
                    cache: 'no-store'
                })
                const userJson = await userRes.json()
                if (userJson.code === 0) {
                    nickname = userJson.data?.info?.uname || ""
                    avatar = userJson.data?.info?.face || ""
                }
            } catch (e) {
                // 忽略用户信息获取失败
            }
        }

        // 统一返回格式
        return NextResponse.json({
            code: 0,
            data: {
                live_status: data.live_status,
                title: data.title,
                nickname: nickname,
                avatar: avatar
            }
        })
    } catch (error) {
        return NextResponse.json(
            { error: "Failed to fetch from Bilibili", message: error instanceof Error ? error.message : String(error) },
            { status: 500 }
        )
    }
}
