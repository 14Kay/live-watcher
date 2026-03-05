"use client"

import { useState, useEffect, useCallback } from "react"
import type { AppSettings } from "@/types"
import { DEFAULT_SETTINGS } from "@/types"
import { getSettings, saveSettings } from "@/lib/db"

type ThemeMode = "system" | "light" | "dark"

/**
 * 主题管理 Hook
 * 支持手动切换和跟随系统
 */
export function useTheme() {
    const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS)
    const [settingsLoaded, setSettingsLoaded] = useState(false)

    // 从 IndexedDB 加载设置
    useEffect(() => {
        getSettings().then(data => {
            setSettings(data)
            setSettingsLoaded(true)
        })
    }, [])

    // 应用主题到 DOM
    useEffect(() => {
        if (!settingsLoaded) return

        const apply = (mode: ThemeMode) => {
            if (mode === "system") {
                const isDark = window.matchMedia("(prefers-color-scheme: dark)").matches
                document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light")
            } else {
                document.documentElement.setAttribute("data-theme", mode)
            }
        }

        apply(settings.theme)

        // 监听系统主题变化
        if (settings.theme === "system") {
            const mql = window.matchMedia("(prefers-color-scheme: dark)")
            const handler = () => apply("system")
            mql.addEventListener("change", handler)
            return () => mql.removeEventListener("change", handler)
        }
    }, [settings.theme, settingsLoaded])

    // 更新设置并持久化
    const updateSettings = useCallback((updates: Partial<AppSettings>) => {
        setSettings(prev => {
            const next = { ...prev, ...updates }
            saveSettings(next)
            return next
        })
    }, [])

    // 切换主题（循环切换: system → light → dark → system）
    const cycleTheme = useCallback(() => {
        const order: ThemeMode[] = ["system", "light", "dark"]
        const currentIndex = order.indexOf(settings.theme)
        const nextTheme = order[(currentIndex + 1) % order.length]
        updateSettings({ theme: nextTheme })
    }, [settings.theme, updateSettings])

    return {
        settings,
        settingsLoaded,
        updateSettings,
        cycleTheme,
    }
}
