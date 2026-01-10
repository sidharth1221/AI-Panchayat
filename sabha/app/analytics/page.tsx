"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Zap, Clock, Coins, Activity, BarChart3, ArrowUp, ArrowDown } from "lucide-react"

interface Metric {
    id: number
    mode: string
    latency_ms: number
    cost_usd: number
    timestamp: string
    models_used: string[]
}

export default function AnalyticsPage() {
    const [metrics, setMetrics] = useState<Metric[]>([])
    const [loading, setLoading] = useState(true)
    const [stats, setStats] = useState({
        avgLatencyCount: 0,
        avgLatencySpeed: 0,
        avgLatencyCouncil: 0,
        totalCost: 0,
        totalRequests: 0
    })

    useEffect(() => {
        const calculateStats = (data: Metric[]) => {
            let totalSpeedLatency = 0
            let countSpeed = 0
            let totalCouncilLatency = 0
            let countCouncil = 0
            let totalCost = 0

            data.forEach(m => {
                totalCost += m.cost_usd || 0
                if (m.mode === 'speed' || m.mode === 'SIMPLE') {
                    totalSpeedLatency += m.latency_ms
                    countSpeed++
                } else {
                    totalCouncilLatency += m.latency_ms
                    countCouncil++
                }
            })

            setStats({
                avgLatencySpeed: countSpeed ? totalSpeedLatency / countSpeed : 0,
                avgLatencyCouncil: countCouncil ? totalCouncilLatency / countCouncil : 0,
                avgLatencyCount: 0, // Unused
                totalCost,
                totalRequests: data.length
            })
        }

        const fetchMetrics = async () => {
            try {
                const { data, error } = await supabase
                    .from('metrics')
                    .select('*')
                    .order('timestamp', { ascending: false })
                    .limit(50)

                if (error) throw error

                if (data) {
                    setMetrics(data)
                    calculateStats(data)
                }
            } catch (e) {
                console.error("Error fetching metrics:", e)
            } finally {
                setLoading(false)
            }
        }
        fetchMetrics()
    }, [])



    if (loading) {
        return (
            <div className="min-h-screen bg-black text-white flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-black text-foreground p-8 pb-32">
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex flex-col gap-2">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
                        System Analytics
                    </h1>
                    <p className="text-muted-foreground">Real-time performance metrics of the AI Panchayat Council.</p>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="bg-zinc-900 border-zinc-800">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Total Requests</CardTitle>
                            <Activity className="h-4 w-4 text-red-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.totalRequests}</div>
                            <p className="text-xs text-muted-foreground">Last 50 queries</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-zinc-900 border-zinc-800">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Speed Mode</CardTitle>
                            <Zap className="h-4 w-4 text-yellow-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-yellow-500">{(stats.avgLatencySpeed / 1000).toFixed(2)}s</div>
                            <p className="text-xs text-muted-foreground">Latency (Vayu)</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-zinc-900 border-zinc-800">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Council Mode</CardTitle>
                            <Clock className="h-4 w-4 text-blue-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-500">{(stats.avgLatencyCouncil / 1000).toFixed(2)}s</div>
                            <p className="text-xs text-muted-foreground">Latency (Full Debate)</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-zinc-900 border-zinc-800">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Est. Cost</CardTitle>
                            <Coins className="h-4 w-4 text-green-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-500">${stats.totalCost.toFixed(3)}</div>
                            <p className="text-xs text-muted-foreground">Total Usage</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Charts Area */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Latency Distribution */}
                    <Card className="bg-zinc-900 border-zinc-800">
                        <CardHeader>
                            <CardTitle>Latency Distribution</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {metrics.slice(0, 5).map((m, i) => (
                                    <div key={i} className="space-y-1">
                                        <div className="flex justify-between text-xs">
                                            <span className="text-zinc-400">Query #{m.id} ({m.mode})</span>
                                            <span className="text-zinc-500">{(m.latency_ms / 1000).toFixed(1)}s</span>
                                        </div>
                                        <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full ${m.mode === 'speed' ? 'bg-yellow-500' : 'bg-blue-500'}`}
                                                style={{ width: `${Math.min(100, (m.latency_ms / 15000) * 100)}%` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Cost Heatmap (Simplified List) */}
                    <Card className="bg-zinc-900 border-zinc-800">
                        <CardHeader>
                            <CardTitle>Recent Query Costs</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                {metrics.slice(0, 8).map((m, i) => (
                                    <div key={i} className="flex justify-between items-center p-2 rounded bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-medium uppercase text-zinc-300">{m.mode || 'N/A'}</span>
                                            <span className="text-xs text-zinc-500">{new Date(m.timestamp).toLocaleTimeString()}</span>
                                        </div>
                                        <div className="text-right">
                                            <span className="block font-mono text-green-400">${m.cost_usd}</span>
                                            <span className="text-[10px] text-zinc-600">
                                                {Array.isArray(m.models_used) ? m.models_used.length : 0} Models
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
