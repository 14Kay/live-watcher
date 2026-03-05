import { NextResponse } from "next/server"
import https from "https"

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const roomId = searchParams.get("roomId")

    if (!roomId) {
        return NextResponse.json({ error: "Missing roomId" }, { status: 400 })
    }

    const host = "live.douyin.com"
    const path = `/webcast/room/web/enter/?aid=6383&app_name=douyin_web&live_id=1&device_platform=web&language=zh-CN&cookie_enabled=true&browser_language=zh-CN&browser_platform=Win32&browser_name=Chrome&browser_version=120&web_rid=${roomId}`

    try {
        // 使用原生的 https 绕过 fetch 对 IPv6 偏好以及 ECONNRESET
        const data = await new Promise((resolve, reject) => {
            const req = https.request({
                hostname: host,
                path: path,
                method: "GET",
                headers: {
                    "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1",
                    "Cookie": "ttwid=1%7CtUyhwuoB_Z8TH0TOLEC2qf8fRjwq8iuz7jqfh9Qc9e8%7C1772696826%7Cb96ed145ce3e48d3c8f3b7edc0b1947108e0e00a60de092897318136556d4a2b;",
                    "Accept": "application/json",
                    "Connection": "keep-alive"
                },
                timeout: 8000,
                family: 4 // 强制使用 IPv4
            }, (res) => {
                let chunks = "";
                res.on("data", (chunk) => {
                    chunks += chunk;
                });
                res.on("end", () => {
                    if (res.statusCode !== 200) {
                        return reject(new Error(`Status ${res.statusCode}: ${chunks.substring(0, 100)}`));
                    }
                    try {
                        resolve(JSON.parse(chunks));
                    } catch (e) {
                        reject(new Error("Invalid JSON: " + chunks.substring(0, 200)));
                    }
                });
            });

            req.on("error", (e) => reject(e));
            req.on("timeout", () => {
                req.destroy()
                reject(new Error("Request Timeout"))
            });
            req.end();
        });

        return NextResponse.json(data)
    } catch (error) {
        return NextResponse.json(
            { error: "Failed to fetch from Douyin", message: error instanceof Error ? error.message : String(error) },
            { status: 500 }
        )
    }
}
