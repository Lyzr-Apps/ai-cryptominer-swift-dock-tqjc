'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { RiDashboardLine, RiBrainLine, RiWalletLine, RiSettings3Line, RiMenuLine, RiCloseLine, RiSendPlaneFill, RiFlashlightLine, RiTimeLine, RiExchangeLine, RiArrowUpLine, RiArrowDownLine, RiCheckboxCircleLine, RiLoader4Line, RiCpuLine, RiUser3Line, RiNotification3Line, RiGlobalLine, RiShieldCheckLine } from 'react-icons/ri'
import { SiBitcoin, SiEthereum, SiLitecoin } from 'react-icons/si'
import { BsLightningChargeFill, BsGraphUpArrow, BsCurrencyExchange, BsGearWideConnected } from 'react-icons/bs'
import { HiOutlineSparkles } from 'react-icons/hi'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

// ============================================================
// CONSTANTS
// ============================================================

const AGENT_ID = '6999ef458878280b4925bfda'

// ============================================================
// TYPES
// ============================================================

interface AgentResponseData {
  recommendation: string
  details: string
  action_items: string[]
  market_insight: string
  profitability_note: string
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  data: AgentResponseData | null
}

type ScreenName = 'dashboard' | 'optimizer' | 'wallet' | 'settings'

// ============================================================
// MOCK DATA
// ============================================================

const EARNINGS_7D = [
  { day: 'Mon', earnings: 42.1 },
  { day: 'Tue', earnings: 45.8 },
  { day: 'Wed', earnings: 39.2 },
  { day: 'Thu', earnings: 51.6 },
  { day: 'Fri', earnings: 48.3 },
  { day: 'Sat', earnings: 53.1 },
  { day: 'Sun', earnings: 48.32 },
]

const EARNINGS_30D = [
  { day: 'W1', earnings: 310 },
  { day: 'W2', earnings: 345 },
  { day: 'W3', earnings: 298 },
  { day: 'W4', earnings: 380 },
  { day: 'W5', earnings: 342 },
]

const MOCK_TRANSACTIONS = [
  { id: 1, date: '2026-02-21', amount: '0.00142', coin: 'BTC', status: 'Confirmed', icon: SiBitcoin },
  { id: 2, date: '2026-02-20', amount: '0.0387', coin: 'ETH', status: 'Confirmed', icon: SiEthereum },
  { id: 3, date: '2026-02-19', amount: '0.00138', coin: 'BTC', status: 'Confirmed', icon: SiBitcoin },
  { id: 4, date: '2026-02-18', amount: '0.0412', coin: 'ETH', status: 'Pending', icon: SiEthereum },
  { id: 5, date: '2026-02-17', amount: '0.52', coin: 'LTC', status: 'Confirmed', icon: SiLitecoin },
  { id: 6, date: '2026-02-16', amount: '0.00155', coin: 'BTC', status: 'Confirmed', icon: SiBitcoin },
  { id: 7, date: '2026-02-15', amount: '0.0395', coin: 'ETH', status: 'Confirmed', icon: SiEthereum },
]

const WALLET_HISTORY = [
  { id: 1, date: '2026-02-21', type: 'Mining', amount: '+0.00142', coin: 'BTC', status: 'Confirmed' },
  { id: 2, date: '2026-02-20', type: 'Mining', amount: '+0.0387', coin: 'ETH', status: 'Confirmed' },
  { id: 3, date: '2026-02-19', type: 'Transfer', amount: '-0.05', coin: 'ETH', status: 'Confirmed' },
  { id: 4, date: '2026-02-18', type: 'Fee', amount: '-0.0003', coin: 'BTC', status: 'Confirmed' },
  { id: 5, date: '2026-02-17', type: 'Mining', amount: '+0.52', coin: 'LTC', status: 'Confirmed' },
  { id: 6, date: '2026-02-16', type: 'Mining', amount: '+0.00155', coin: 'BTC', status: 'Pending' },
  { id: 7, date: '2026-02-15', type: 'Transfer', amount: '-1.2', coin: 'LTC', status: 'Confirmed' },
  { id: 8, date: '2026-02-14', type: 'Mining', amount: '+0.0395', coin: 'ETH', status: 'Confirmed' },
  { id: 9, date: '2026-02-13', type: 'Fee', amount: '-0.0001', coin: 'ETH', status: 'Failed' },
  { id: 10, date: '2026-02-12', type: 'Mining', amount: '+0.00148', coin: 'BTC', status: 'Confirmed' },
]

const SAMPLE_MESSAGES: ChatMessage[] = [
  {
    role: 'user',
    content: 'What is the best coin to mine right now?',
    data: null,
  },
  {
    role: 'assistant',
    content: 'Based on current market conditions, Ethereum remains the most profitable option for your GPU setup.',
    data: {
      recommendation: 'Continue mining Ethereum (ETH) with your current GPU setup for optimal returns.',
      details: 'With your current hash rate of 342.8 MH/s and electricity cost of $0.08/kWh, Ethereum mining yields approximately $48.32/day. The upcoming network adjustments may increase difficulty by 3-5%, but the projected price appreciation offsets this increase. Alternative coins like Ravencoin (RVN) and Ergo (ERG) show promise but currently yield 15-20% less than ETH for equivalent hardware.',
      action_items: [
        'Maintain current ETH mining configuration on all 4 active GPUs',
        'Update mining software to latest version for 2-3% efficiency gain',
        'Monitor gas prices and switch pool if fees exceed 1.5%',
        'Consider allocating 1 GPU to Ergo as a hedge position'
      ],
      market_insight: 'ETH trading at $1,128 with bullish momentum. Network hash rate stable at 850 TH/s. Gas fees averaging 12 gwei, favorable for miners.',
      profitability_note: 'Estimated monthly profit: $1,449.60 after electricity costs ($312/mo). ROI on hardware: 8.2 months remaining.'
    },
  },
]

const QUICK_PROMPTS = [
  'Best coin right now',
  'Reduce energy cost',
  'Optimize hash rate',
  'Pool comparison',
]

// ============================================================
// HELPER: Markdown Renderer
// ============================================================

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-[hsl(180,100%,70%)]">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1 text-[hsl(180,100%,70%)]">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1 text-[hsl(180,100%,70%)]">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2 text-[hsl(180,100%,70%)]">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm text-[hsl(180,50%,45%)]">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm text-[hsl(180,50%,45%)]">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm text-[hsl(180,50%,45%)]">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

// ============================================================
// ERROR BOUNDARY
// ============================================================

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// CUSTOM TOOLTIP FOR CHART
// ============================================================

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value?: number }>; label?: string }) {
  if (!active || !Array.isArray(payload) || payload.length === 0) return null
  return (
    <div className="glass-card rounded px-3 py-2 text-xs">
      <p className="text-[hsl(180,100%,70%)] font-semibold">{label}</p>
      <p className="text-[hsl(60,100%,50%)]">${payload[0]?.value?.toFixed(2) ?? '0.00'}</p>
    </div>
  )
}

// ============================================================
// STAT CARD
// ============================================================

function StatCard({ icon, label, value, trend, trendUp }: { icon: React.ReactNode; label: string; value: string; trend: string; trendUp: boolean }) {
  return (
    <div className="glass-card rounded p-4 transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,255,255,0.15)]">
      <div className="flex items-center justify-between mb-3">
        <div className="w-10 h-10 rounded flex items-center justify-center bg-[hsl(260,20%,15%)]">
          {icon}
        </div>
        <Badge className={trendUp ? 'bg-[hsl(120,80%,25%)] text-[hsl(120,100%,70%)] border-0 text-xs' : 'bg-[hsl(0,80%,25%)] text-[hsl(0,100%,70%)] border-0 text-xs'}>
          {trendUp ? <RiArrowUpLine className="w-3 h-3 mr-0.5" /> : <RiArrowDownLine className="w-3 h-3 mr-0.5" />}
          {trend}
        </Badge>
      </div>
      <p className="text-2xl font-bold text-[hsl(180,100%,70%)] tracking-wide">{value}</p>
      <p className="text-xs text-[hsl(180,50%,45%)] mt-1 tracking-wide uppercase">{label}</p>
    </div>
  )
}

// ============================================================
// TRANSACTION ROW
// ============================================================

function TransactionRow({ date, amount, coin, status, icon: Icon }: { date: string; amount: string; coin: string; status: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-[rgba(255,255,255,0.05)] last:border-0">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded flex items-center justify-center bg-[hsl(260,20%,15%)]">
          <Icon className="w-4 h-4 text-[hsl(60,100%,50%)]" />
        </div>
        <div>
          <p className="text-sm font-medium text-[hsl(180,100%,70%)]">{amount} {coin}</p>
          <p className="text-xs text-[hsl(180,50%,45%)]">{date}</p>
        </div>
      </div>
      <Badge className={status === 'Confirmed' ? 'bg-[hsl(120,80%,15%)] text-[hsl(120,100%,60%)] border-0 text-xs' : 'bg-[hsl(40,80%,15%)] text-[hsl(40,100%,60%)] border-0 text-xs'}>
        {status}
      </Badge>
    </div>
  )
}

// ============================================================
// AI RESPONSE CARD
// ============================================================

function AIResponseCard({ data }: { data: AgentResponseData }) {
  return (
    <div className="space-y-3 mt-2">
      {data.recommendation && (
        <div className="glass-card rounded p-3 border-l-2 border-l-[hsl(180,100%,50%)]">
          <p className="text-xs uppercase tracking-wider text-[hsl(180,50%,45%)] mb-1">Recommendation</p>
          <p className="text-sm text-[hsl(180,100%,70%)]">{renderMarkdown(data.recommendation)}</p>
        </div>
      )}
      {data.details && (
        <div className="glass-card rounded p-3">
          <p className="text-xs uppercase tracking-wider text-[hsl(180,50%,45%)] mb-1">Details</p>
          <div className="text-sm text-[hsl(180,50%,55%)]">{renderMarkdown(data.details)}</div>
        </div>
      )}
      {Array.isArray(data.action_items) && data.action_items.length > 0 && (
        <div className="glass-card rounded p-3">
          <p className="text-xs uppercase tracking-wider text-[hsl(180,50%,45%)] mb-2">Action Items</p>
          <ol className="space-y-1.5">
            {data.action_items.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm text-[hsl(180,50%,55%)]">
                <span className="w-5 h-5 rounded flex items-center justify-center bg-[hsl(180,100%,50%)] text-[hsl(260,30%,6%)] text-xs font-bold flex-shrink-0 mt-0.5">{idx + 1}</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
      {data.market_insight && (
        <div className="glass-card rounded p-3 border-l-2 border-l-[hsl(60,100%,50%)]">
          <p className="text-xs uppercase tracking-wider text-[hsl(60,100%,50%)] mb-1">Market Insight</p>
          <p className="text-sm text-[hsl(180,50%,55%)]">{data.market_insight}</p>
        </div>
      )}
      {data.profitability_note && (
        <div className="glass-card rounded p-3 border-l-2 border-l-[hsl(300,80%,50%)]">
          <p className="text-xs uppercase tracking-wider text-[hsl(300,80%,60%)] mb-1">Profitability</p>
          <p className="text-sm text-[hsl(180,50%,55%)]">{data.profitability_note}</p>
        </div>
      )}
    </div>
  )
}

// ============================================================
// DASHBOARD SCREEN
// ============================================================

function DashboardScreen({ onNavigate, showSample }: { onNavigate: (s: ScreenName) => void; showSample: boolean }) {
  const [chartRange, setChartRange] = useState<'7d' | '30d'>('7d')
  const chartData = chartRange === '7d' ? EARNINGS_7D : EARNINGS_30D

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[hsl(180,100%,70%)] tracking-wide">Dashboard</h1>
          <p className="text-sm text-[hsl(180,50%,45%)]">Mining operations overview</p>
        </div>
        <Button onClick={() => onNavigate('optimizer')} className="bg-[hsl(60,100%,50%)] text-[hsl(260,30%,6%)] hover:bg-[hsl(60,100%,60%)] font-semibold glow-yellow">
          <BsLightningChargeFill className="w-4 h-4 mr-2" />
          Optimize Now
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<RiWalletLine className="w-5 h-5 text-[hsl(180,100%,50%)]" />} label="Wallet Balance" value={showSample ? '$12,847.53' : '$0.00'} trend={showSample ? '+5.2%' : '0%'} trendUp={showSample} />
        <StatCard icon={<RiCpuLine className="w-5 h-5 text-[hsl(300,80%,50%)]" />} label="Hash Rate" value={showSample ? '342.8 MH/s' : '0 MH/s'} trend={showSample ? '+2.1%' : '0%'} trendUp={showSample} />
        <StatCard icon={<BsGraphUpArrow className="w-5 h-5 text-[hsl(60,100%,50%)]" />} label="Daily Earnings" value={showSample ? '$48.32' : '$0.00'} trend={showSample ? '-1.3%' : '0%'} trendUp={false} />
        <StatCard icon={<BsGearWideConnected className="w-5 h-5 text-[hsl(120,100%,50%)]" />} label="Active Miners" value={showSample ? '4/6' : '0/0'} trend={showSample ? 'Online' : 'Offline'} trendUp={showSample} />
      </div>

      {/* Chart + Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Earnings Chart */}
        <div className="lg:col-span-2 glass-card rounded p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[hsl(180,100%,70%)] tracking-wide">Earnings</h2>
            <div className="flex gap-1 bg-[hsl(260,20%,12%)] rounded p-0.5">
              <button onClick={() => setChartRange('7d')} className={`px-3 py-1 rounded text-xs font-medium transition-all ${chartRange === '7d' ? 'bg-[hsl(180,100%,50%)] text-[hsl(260,30%,6%)] glow-cyan' : 'text-[hsl(180,50%,45%)] hover:text-[hsl(180,100%,70%)]'}`}>
                7D
              </button>
              <button onClick={() => setChartRange('30d')} className={`px-3 py-1 rounded text-xs font-medium transition-all ${chartRange === '30d' ? 'bg-[hsl(180,100%,50%)] text-[hsl(260,30%,6%)] glow-cyan' : 'text-[hsl(180,50%,45%)] hover:text-[hsl(180,100%,70%)]'}`}>
                30D
              </button>
            </div>
          </div>
          {showSample ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="earnGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(180,100%,50%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(180,100%,50%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,255,255,0.08)" />
                  <XAxis dataKey="day" tick={{ fill: 'hsl(180,50%,45%)', fontSize: 12 }} axisLine={{ stroke: 'rgba(0,255,255,0.15)' }} />
                  <YAxis tick={{ fill: 'hsl(180,50%,45%)', fontSize: 12 }} axisLine={{ stroke: 'rgba(0,255,255,0.15)' }} />
                  <Tooltip content={<ChartTooltip />} />
                  <Area type="monotone" dataKey="earnings" stroke="hsl(180,100%,50%)" strokeWidth={2} fillOpacity={1} fill="url(#earnGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-[hsl(180,50%,45%)] text-sm">
              No earnings data yet. Start mining to see your chart.
            </div>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="glass-card rounded p-5">
          <h2 className="text-lg font-semibold text-[hsl(180,100%,70%)] tracking-wide mb-4">Recent Payouts</h2>
          {showSample ? (
            <ScrollArea className="h-64">
              <div className="space-y-0">
                {MOCK_TRANSACTIONS.map((tx) => (
                  <TransactionRow key={tx.id} date={tx.date} amount={tx.amount} coin={tx.coin} status={tx.status} icon={tx.icon} />
                ))}
              </div>
            </ScrollArea>
          ) : (
            <div className="h-64 flex items-center justify-center text-[hsl(180,50%,45%)] text-sm">
              No transactions yet.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ============================================================
// OPTIMIZER SCREEN (CHAT)
// ============================================================

function OptimizerScreen({ showSample, activeAgentId, setActiveAgentId }: { showSample: boolean; activeAgentId: string | null; setActiveAgentId: (id: string | null) => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputVal, setInputVal] = useState('')
  const [loading, setLoading] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (showSample && messages.length === 0) {
      setMessages(SAMPLE_MESSAGES)
    }
  }, [showSample, messages.length])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || loading) return
    const userMsg: ChatMessage = { role: 'user', content: text.trim(), data: null }
    setMessages(prev => [...prev, userMsg])
    setInputVal('')
    setLoading(true)
    setActiveAgentId(AGENT_ID)

    try {
      const res = await callAIAgent(text.trim(), AGENT_ID)
      if (res.success && res.response?.result) {
        const d = res.response.result
        const assistantMsg: ChatMessage = {
          role: 'assistant',
          content: d.recommendation || d.details || res.response?.message || 'Analysis complete.',
          data: {
            recommendation: d.recommendation || '',
            details: d.details || '',
            action_items: Array.isArray(d.action_items) ? d.action_items : [],
            market_insight: d.market_insight || '',
            profitability_note: d.profitability_note || '',
          },
        }
        setMessages(prev => [...prev, assistantMsg])
      } else {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: res.response?.message || res.error || 'Sorry, I could not process that request.',
          data: null,
        }])
      }
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'An error occurred while communicating with the AI agent. Please try again.',
        data: null,
      }])
    }
    setLoading(false)
    setActiveAgentId(null)
  }, [loading, setActiveAgentId])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(inputVal)
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Context bar */}
      <div className="glass-card rounded p-3 mb-4 flex items-center gap-6 text-xs text-[hsl(180,50%,45%)] tracking-wide">
        <span className="flex items-center gap-1.5"><RiCpuLine className="w-3.5 h-3.5 text-[hsl(180,100%,50%)]" /> Hash Rate: 342.8 MH/s</span>
        <span className="flex items-center gap-1.5"><SiEthereum className="w-3.5 h-3.5 text-[hsl(300,80%,50%)]" /> Active: ETH</span>
        <span className="flex items-center gap-1.5"><RiTimeLine className="w-3.5 h-3.5 text-[hsl(120,100%,50%)]" /> Uptime: 99.2%</span>
      </div>

      {/* Chat area */}
      <div className="flex-1 min-h-0">
        <ScrollArea className="h-[calc(100vh-320px)]">
          <div className="space-y-4 pr-2">
            {messages.length === 0 && !loading && (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-16 h-16 rounded-full bg-[hsl(260,20%,15%)] flex items-center justify-center mb-4 glow-cyan">
                  <RiBrainLine className="w-8 h-8 text-[hsl(180,100%,50%)]" />
                </div>
                <h2 className="text-xl font-bold text-[hsl(180,100%,70%)] mb-2">AI Mining Optimizer</h2>
                <p className="text-sm text-[hsl(180,50%,45%)] max-w-md">Ask me about mining optimization, coin selection, energy costs, pool comparisons, and profitability forecasting. I analyze real-time market data to maximize your returns.</p>
              </div>
            )}

            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] ${msg.role === 'user' ? 'order-1' : 'order-1'}`}>
                  {msg.role === 'assistant' && (
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-6 h-6 rounded flex items-center justify-center bg-[hsl(300,80%,25%)]">
                        <RiBrainLine className="w-3.5 h-3.5 text-[hsl(300,80%,70%)]" />
                      </div>
                      <span className="text-xs text-[hsl(300,80%,60%)] font-medium tracking-wide">Mining AI</span>
                    </div>
                  )}
                  <div className={`rounded p-4 ${msg.role === 'user' ? 'glass-card border-l-2 border-l-[hsl(180,100%,50%)] ml-auto' : 'glass-card border-l-2 border-l-[hsl(300,80%,50%)]'}`}>
                    {msg.role === 'user' ? (
                      <p className="text-sm text-[hsl(180,100%,70%)]">{msg.content}</p>
                    ) : msg.data ? (
                      <AIResponseCard data={msg.data} />
                    ) : (
                      <div className="text-sm text-[hsl(180,50%,55%)]">{renderMarkdown(msg.content)}</div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="glass-card rounded p-4 border-l-2 border-l-[hsl(300,80%,50%)]">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-6 h-6 rounded flex items-center justify-center bg-[hsl(300,80%,25%)]">
                      <RiBrainLine className="w-3.5 h-3.5 text-[hsl(300,80%,70%)]" />
                    </div>
                    <span className="text-xs text-[hsl(300,80%,60%)] font-medium tracking-wide">Mining AI</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-[hsl(180,50%,45%)]">
                    <RiLoader4Line className="w-4 h-4 animate-spin text-[hsl(180,100%,50%)]" />
                    Analyzing mining data...
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
        </ScrollArea>
      </div>

      {/* Quick prompts */}
      <div className="flex flex-wrap gap-2 mt-3 mb-3">
        {QUICK_PROMPTS.map((prompt) => (
          <button key={prompt} onClick={() => sendMessage(prompt)} disabled={loading} className="px-3 py-1.5 rounded-full text-xs font-medium border border-[hsl(180,60%,30%)] text-[hsl(180,100%,70%)] bg-transparent hover:bg-[hsl(180,100%,50%)] hover:text-[hsl(260,30%,6%)] transition-all duration-200 hover:shadow-[0_0_10px_rgba(0,255,255,0.3)] disabled:opacity-50 disabled:cursor-not-allowed tracking-wide">
            {prompt}
          </button>
        ))}
      </div>

      {/* Input area */}
      <div className="flex gap-2">
        <Input value={inputVal} onChange={(e) => setInputVal(e.target.value)} onKeyDown={handleKeyDown} placeholder="Ask about mining optimization..." disabled={loading} className="flex-1 bg-[hsl(260,20%,12%)] border-[hsl(180,60%,30%)] text-[hsl(180,100%,70%)] placeholder:text-[hsl(180,50%,35%)] focus:border-[hsl(180,100%,50%)] focus:ring-[hsl(180,100%,50%)]" />
        <Button onClick={() => sendMessage(inputVal)} disabled={loading || !inputVal.trim()} className="bg-[hsl(180,100%,50%)] text-[hsl(260,30%,6%)] hover:bg-[hsl(180,100%,60%)] glow-cyan disabled:opacity-50">
          {loading ? <RiLoader4Line className="w-5 h-5 animate-spin" /> : <RiSendPlaneFill className="w-5 h-5" />}
        </Button>
      </div>
    </div>
  )
}

// ============================================================
// WALLET SCREEN
// ============================================================

function WalletScreen({ showSample }: { showSample: boolean }) {
  const holdings = [
    { icon: SiBitcoin, name: 'Bitcoin', symbol: 'BTC', qty: '0.1842', usd: '$8,432.16', change: '+3.4%', up: true, color: 'hsl(40,100%,50%)' },
    { icon: SiEthereum, name: 'Ethereum', symbol: 'ETH', qty: '2.847', usd: '$3,215.37', change: '+1.8%', up: true, color: 'hsl(230,60%,60%)' },
    { icon: SiLitecoin, name: 'Litecoin', symbol: 'LTC', qty: '8.32', usd: '$1,200.00', change: '-0.6%', up: false, color: 'hsl(210,10%,70%)' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[hsl(180,100%,70%)] tracking-wide">Wallet</h1>
        <p className="text-sm text-[hsl(180,50%,45%)]">Portfolio and transaction history</p>
      </div>

      {/* Portfolio Summary */}
      <div className="glass-card rounded p-6 glow-cyan">
        <p className="text-xs uppercase tracking-wider text-[hsl(180,50%,45%)] mb-1">Total Portfolio Value</p>
        <p className="text-3xl font-bold text-[hsl(180,100%,70%)] tracking-wide">{showSample ? '$12,847.53' : '$0.00'}</p>
        {showSample && (
          <div className="flex items-center gap-2 mt-2">
            <Badge className="bg-[hsl(120,80%,15%)] text-[hsl(120,100%,60%)] border-0 text-xs">
              <RiArrowUpLine className="w-3 h-3 mr-0.5" />
              +$342.18 (+2.73%)
            </Badge>
            <span className="text-xs text-[hsl(180,50%,45%)]">24h</span>
          </div>
        )}
      </div>

      {/* Holdings */}
      <div className="glass-card rounded p-5">
        <h2 className="text-lg font-semibold text-[hsl(180,100%,70%)] tracking-wide mb-4">Holdings</h2>
        {showSample ? (
          <div className="space-y-0">
            {holdings.map((h) => (
              <div key={h.symbol} className="flex items-center justify-between py-3 border-b border-[rgba(255,255,255,0.05)] last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded flex items-center justify-center bg-[hsl(260,20%,15%)]">
                    <h.icon className="w-5 h-5" style={{ color: h.color }} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[hsl(180,100%,70%)]">{h.name}</p>
                    <p className="text-xs text-[hsl(180,50%,45%)]">{h.qty} {h.symbol}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-[hsl(180,100%,70%)]">{h.usd}</p>
                  <Badge className={h.up ? 'bg-[hsl(120,80%,15%)] text-[hsl(120,100%,60%)] border-0 text-xs' : 'bg-[hsl(0,80%,15%)] text-[hsl(0,100%,60%)] border-0 text-xs'}>
                    {h.change}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center text-sm text-[hsl(180,50%,45%)]">No holdings yet. Start mining to accumulate coins.</div>
        )}
      </div>

      {/* Transaction History */}
      <div className="glass-card rounded p-5">
        <h2 className="text-lg font-semibold text-[hsl(180,100%,70%)] tracking-wide mb-4">Transaction History</h2>
        {showSample ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgba(255,255,255,0.1)]">
                  <th className="text-left py-2 text-xs text-[hsl(180,50%,45%)] uppercase tracking-wider font-medium">Date</th>
                  <th className="text-left py-2 text-xs text-[hsl(180,50%,45%)] uppercase tracking-wider font-medium">Type</th>
                  <th className="text-right py-2 text-xs text-[hsl(180,50%,45%)] uppercase tracking-wider font-medium">Amount</th>
                  <th className="text-center py-2 text-xs text-[hsl(180,50%,45%)] uppercase tracking-wider font-medium">Coin</th>
                  <th className="text-right py-2 text-xs text-[hsl(180,50%,45%)] uppercase tracking-wider font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {WALLET_HISTORY.map((tx) => (
                  <tr key={tx.id} className="border-b border-[rgba(255,255,255,0.04)] hover:bg-[rgba(0,255,255,0.03)] transition-colors">
                    <td className="py-2.5 text-[hsl(180,50%,55%)]">{tx.date}</td>
                    <td className="py-2.5">
                      <Badge className={tx.type === 'Mining' ? 'bg-[hsl(180,80%,15%)] text-[hsl(180,100%,60%)] border-0 text-xs' : tx.type === 'Transfer' ? 'bg-[hsl(300,80%,15%)] text-[hsl(300,80%,60%)] border-0 text-xs' : 'bg-[hsl(260,20%,20%)] text-[hsl(180,50%,45%)] border-0 text-xs'}>
                        {tx.type}
                      </Badge>
                    </td>
                    <td className={`py-2.5 text-right font-mono ${tx.amount.startsWith('+') ? 'text-[hsl(120,100%,60%)]' : 'text-[hsl(0,100%,60%)]'}`}>{tx.amount}</td>
                    <td className="py-2.5 text-center text-[hsl(180,100%,70%)]">{tx.coin}</td>
                    <td className="py-2.5 text-right">
                      <Badge className={tx.status === 'Confirmed' ? 'bg-[hsl(120,80%,15%)] text-[hsl(120,100%,60%)] border-0 text-xs' : tx.status === 'Pending' ? 'bg-[hsl(40,80%,15%)] text-[hsl(40,100%,60%)] border-0 text-xs' : 'bg-[hsl(0,80%,15%)] text-[hsl(0,100%,60%)] border-0 text-xs'}>
                        {tx.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-8 text-center text-sm text-[hsl(180,50%,45%)]">No transactions to display.</div>
        )}
      </div>
    </div>
  )
}

// ============================================================
// SETTINGS SCREEN
// ============================================================

function SettingsScreen() {
  const [poolUrl, setPoolUrl] = useState('stratum+tcp://eth.pool.example.com:4444')
  const [workerName, setWorkerName] = useState('rig-alpha-01')
  const [algorithm, setAlgorithm] = useState('Ethash')
  const [emailNotif, setEmailNotif] = useState(true)
  const [pushNotif, setPushNotif] = useState(false)
  const [currency, setCurrency] = useState('USD')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[hsl(180,100%,70%)] tracking-wide">Settings</h1>
        <p className="text-sm text-[hsl(180,50%,45%)]">Configure your mining setup</p>
      </div>

      {/* Mining Config */}
      <div className="glass-card rounded p-5">
        <div className="flex items-center gap-2 mb-4">
          <BsGearWideConnected className="w-5 h-5 text-[hsl(180,100%,50%)]" />
          <h2 className="text-lg font-semibold text-[hsl(180,100%,70%)] tracking-wide">Mining Configuration</h2>
        </div>
        <div className="space-y-4">
          <div>
            <Label className="text-xs text-[hsl(180,50%,45%)] uppercase tracking-wider mb-1.5 block">Pool URL</Label>
            <Input value={poolUrl} onChange={(e) => setPoolUrl(e.target.value)} className="bg-[hsl(260,20%,12%)] border-[hsl(180,60%,30%)] text-[hsl(180,100%,70%)] focus:border-[hsl(180,100%,50%)] font-mono text-sm" />
          </div>
          <div>
            <Label className="text-xs text-[hsl(180,50%,45%)] uppercase tracking-wider mb-1.5 block">Worker Name</Label>
            <Input value={workerName} onChange={(e) => setWorkerName(e.target.value)} className="bg-[hsl(260,20%,12%)] border-[hsl(180,60%,30%)] text-[hsl(180,100%,70%)] focus:border-[hsl(180,100%,50%)] font-mono text-sm" />
          </div>
          <div>
            <Label className="text-xs text-[hsl(180,50%,45%)] uppercase tracking-wider mb-1.5 block">Algorithm</Label>
            <div className="flex gap-2">
              {['Ethash', 'KawPow', 'Autolykos'].map((algo) => (
                <button key={algo} onClick={() => setAlgorithm(algo)} className={`px-4 py-2 rounded text-xs font-medium transition-all ${algorithm === algo ? 'bg-[hsl(180,100%,50%)] text-[hsl(260,30%,6%)] glow-cyan' : 'bg-[hsl(260,20%,12%)] text-[hsl(180,50%,45%)] border border-[hsl(180,60%,30%)] hover:border-[hsl(180,100%,50%)]'}`}>
                  {algo}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="glass-card rounded p-5">
        <div className="flex items-center gap-2 mb-4">
          <RiNotification3Line className="w-5 h-5 text-[hsl(300,80%,50%)]" />
          <h2 className="text-lg font-semibold text-[hsl(180,100%,70%)] tracking-wide">Notification Preferences</h2>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[hsl(180,100%,70%)]">Email Notifications</p>
              <p className="text-xs text-[hsl(180,50%,45%)]">Receive mining reports via email</p>
            </div>
            <Switch checked={emailNotif} onCheckedChange={setEmailNotif} />
          </div>
          <Separator className="bg-[rgba(255,255,255,0.05)]" />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[hsl(180,100%,70%)]">Push Notifications</p>
              <p className="text-xs text-[hsl(180,50%,45%)]">Real-time alerts for payout events</p>
            </div>
            <Switch checked={pushNotif} onCheckedChange={setPushNotif} />
          </div>
        </div>
      </div>

      {/* Display */}
      <div className="glass-card rounded p-5">
        <div className="flex items-center gap-2 mb-4">
          <RiGlobalLine className="w-5 h-5 text-[hsl(60,100%,50%)]" />
          <h2 className="text-lg font-semibold text-[hsl(180,100%,70%)] tracking-wide">Display Settings</h2>
        </div>
        <div>
          <Label className="text-xs text-[hsl(180,50%,45%)] uppercase tracking-wider mb-1.5 block">Currency Display</Label>
          <div className="flex gap-2">
            {['USD', 'EUR', 'GBP'].map((cur) => (
              <button key={cur} onClick={() => setCurrency(cur)} className={`px-4 py-2 rounded text-xs font-medium transition-all ${currency === cur ? 'bg-[hsl(60,100%,50%)] text-[hsl(260,30%,6%)] glow-yellow' : 'bg-[hsl(260,20%,12%)] text-[hsl(180,50%,45%)] border border-[hsl(180,60%,30%)] hover:border-[hsl(60,100%,50%)]'}`}>
                  {cur}
                </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// SIDEBAR NAV ITEM
// ============================================================

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium transition-all tracking-wide ${active ? 'bg-[rgba(0,255,255,0.1)] text-[hsl(180,100%,50%)] glow-cyan' : 'text-[hsl(180,50%,45%)] hover:text-[hsl(180,100%,70%)] hover:bg-[rgba(0,255,255,0.04)]'}`}>
      {icon}
      <span>{label}</span>
    </button>
  )
}

// ============================================================
// MAIN PAGE
// ============================================================

export default function Page() {
  const [activeScreen, setActiveScreen] = useState<ScreenName>('dashboard')
  const [showSample, setShowSample] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const navItems: { id: ScreenName; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <RiDashboardLine className="w-5 h-5" /> },
    { id: 'optimizer', label: 'AI Optimizer', icon: <RiBrainLine className="w-5 h-5" /> },
    { id: 'wallet', label: 'Wallet', icon: <RiWalletLine className="w-5 h-5" /> },
    { id: 'settings', label: 'Settings', icon: <RiSettings3Line className="w-5 h-5" /> },
  ]

  const handleNavigate = useCallback((screen: ScreenName) => {
    setActiveScreen(screen)
    setSidebarOpen(false)
  }, [])

  return (
    <ErrorBoundary>
      <div className="min-h-screen gradient-bg font-sans flex">
        {/* Mobile overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Sidebar */}
        <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-60 bg-[hsl(260,28%,7%)] border-r border-[hsl(180,50%,25%)] flex flex-col transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
          {/* Logo */}
          <div className="p-5 flex items-center gap-3 border-b border-[rgba(255,255,255,0.05)]">
            <div className="w-9 h-9 rounded flex items-center justify-center bg-[hsl(180,100%,50%)] glow-cyan">
              <RiCpuLine className="w-5 h-5 text-[hsl(260,30%,6%)]" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-[hsl(180,100%,70%)] tracking-wider">CryptoMine AI</h1>
              <p className="text-[10px] text-[hsl(180,50%,45%)] tracking-widest uppercase">Mining Suite</p>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 p-3 space-y-1">
            {navItems.map((item) => (
              <NavItem key={item.id} icon={item.icon} label={item.label} active={activeScreen === item.id} onClick={() => handleNavigate(item.id)} />
            ))}
          </nav>

          {/* Agent Status */}
          <div className="p-3 border-t border-[rgba(255,255,255,0.05)]">
            <div className="glass-card rounded p-3">
              <p className="text-[10px] text-[hsl(180,50%,45%)] uppercase tracking-widest mb-2">AI Agent</p>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${activeAgentId ? 'bg-[hsl(120,100%,50%)] animate-pulse' : 'bg-[hsl(180,50%,30%)]'}`} />
                <span className="text-xs text-[hsl(180,100%,70%)]">Mining Optimizer</span>
              </div>
              <p className="text-[10px] text-[hsl(180,50%,35%)] mt-1 font-mono truncate">{AGENT_ID}</p>
            </div>
          </div>

          {/* User */}
          <div className="p-3 border-t border-[rgba(255,255,255,0.05)]">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[hsl(260,20%,15%)] flex items-center justify-center">
                <RiUser3Line className="w-4 h-4 text-[hsl(180,100%,50%)]" />
              </div>
              <div>
                <p className="text-xs text-[hsl(180,100%,70%)] font-medium">Miner</p>
                <p className="text-[10px] text-[hsl(180,50%,45%)]">Active</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-h-screen min-w-0">
          {/* Top Bar */}
          <header className="h-14 flex items-center justify-between px-4 lg:px-6 border-b border-[rgba(255,255,255,0.05)] bg-[rgba(30,20,60,0.4)] backdrop-blur-sm">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden p-2 text-[hsl(180,100%,70%)] hover:bg-[rgba(0,255,255,0.1)] rounded transition-colors">
              {sidebarOpen ? <RiCloseLine className="w-5 h-5" /> : <RiMenuLine className="w-5 h-5" />}
            </button>
            <div className="flex-1" />
            <div className="flex items-center gap-3">
              <Label htmlFor="sample-toggle" className="text-xs text-[hsl(180,50%,45%)] tracking-wide cursor-pointer">
                Sample Data
              </Label>
              <Switch id="sample-toggle" checked={showSample} onCheckedChange={setShowSample} />
            </div>
          </header>

          {/* Content */}
          <div className="flex-1 p-4 lg:p-6 overflow-y-auto">
            {activeScreen === 'dashboard' && <DashboardScreen onNavigate={handleNavigate} showSample={showSample} />}
            {activeScreen === 'optimizer' && <OptimizerScreen showSample={showSample} activeAgentId={activeAgentId} setActiveAgentId={setActiveAgentId} />}
            {activeScreen === 'wallet' && <WalletScreen showSample={showSample} />}
            {activeScreen === 'settings' && <SettingsScreen />}
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}
