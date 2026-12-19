import React, { useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  Fuel,
  IndianRupee,
  PieChart as PieChartIcon,
  Users,
} from 'lucide-react'
import OwnerLayout from '../../components/OwnerLayout'
import { loadOwnerWorkers } from '../../data/ownerData'
import { loadOwnerOrders } from '../../utils/bookingStore'
import {
  getOwnerFuelPrice,
  getStationTankStock,
} from '../../utils/stationStatusStore'

const PALETTE = [
  { start: '#34D399', end: '#059669', solid: '#10B981' },
  { start: '#60A5FA', end: '#2563EB', solid: '#3B82F6' },
  { start: '#A78BFA', end: '#6D28D9', solid: '#8B5CF6' },
  { start: '#FBBF24', end: '#D97706', solid: '#F59E0B' },
  { start: '#F472B6', end: '#DB2777', solid: '#EC4899' },
  { start: '#38BDF8', end: '#0284C7', solid: '#0EA5E9' },
]

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  }
}

function describeAnnularSector(cx, cy, innerR, outerR, startAngle, endAngle) {
  const outerStart = polarToCartesian(cx, cy, outerR, startAngle)
  const outerEnd = polarToCartesian(cx, cy, outerR, endAngle)
  const innerEnd = polarToCartesian(cx, cy, innerR, endAngle)
  const innerStart = polarToCartesian(cx, cy, innerR, startAngle)
  const largeArc = endAngle - startAngle > 180 ? 1 : 0

  return [
    `M ${outerStart.x} ${outerStart.y}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerEnd.x} ${innerEnd.y}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${innerStart.x} ${innerStart.y}`,
    'Z',
  ].join(' ')
}

/**
 * 360-degree Polar Radial Bar Chart (bars radiate outward from a center ring).
 */
function PolarRadialBarChart({
  data,
  centerValue,
  centerLabel,
  valuePrefix = '',
  emptyText,
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null)
  const size = 250
  const cx = size / 2
  const cy = size / 2
  const innerR = 44
  const maxOuterR = 108

  const maxValue = Math.max(...data.map((d) => d.value), 1)
  const activeItem = hoveredIdx !== null ? data[hoveredIdx] : null

  if (!data || data.length === 0) {
    return (
      <div className="h-[250px] flex items-center justify-center text-[13.5px] text-[#9CA3AF]">
        {emptyText}
      </div>
    )
  }

  const sectorStep = 360 / data.length
  const padDeg = Math.min(6, sectorStep * 0.14)

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <defs>
            {data.map((item, idx) => {
              const c = PALETTE[idx % PALETTE.length]
              return (
                <linearGradient
                  key={item.label}
                  id={`polar-grad-${idx}`}
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor={c.start} />
                  <stop offset="100%" stopColor={c.end} />
                </linearGradient>
              )
            })}
          </defs>

          {/* Concentric Circular Grid Rings */}
          {[0.25, 0.5, 0.75, 1].map((ratio) => (
            <circle
              key={ratio}
              cx={cx}
              cy={cy}
              r={innerR + (maxOuterR - innerR) * ratio}
              fill="none"
              stroke="#E5E7EB"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
          ))}

          {/* Radial Bar Wedges */}
          {data.map((item, idx) => {
            const startAngle = idx * sectorStep + padDeg / 2
            const endAngle = (idx + 1) * sectorStep - padDeg / 2
            const safeEndAngle =
              endAngle - startAngle >= 1 ? endAngle : startAngle + 356
            const outerR =
              innerR +
              Math.max(12, ((item.value || 0) / maxValue) * (maxOuterR - innerR))
            const isHovered = hoveredIdx === idx
            const path = describeAnnularSector(
              cx,
              cy,
              innerR,
              isHovered ? Math.min(maxOuterR + 4, outerR + 4) : outerR,
              startAngle,
              safeEndAngle
            )

            return (
              <path
                key={item.label}
                d={path}
                fill={`url(#polar-grad-${idx})`}
                opacity={hoveredIdx === null || isHovered ? 1 : 0.45}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => setHoveredIdx(isHovered ? null : idx)}
                className="cursor-pointer transition-all duration-200"
              />
            )
          })}

          {/* Inner Cutout Ring */}
          <circle cx={cx} cy={cy} r={innerR - 4} fill="white" className="dark:fill-[#12171d]" />
        </svg>

        {/* Dynamic Center Readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-4 text-center">
          <span className="text-[19px] font-bold text-[#111827] leading-tight">
            {activeItem ? `${valuePrefix}${activeItem.value}` : centerValue}
          </span>
          <span className="text-[11px] font-medium text-[#6B7280] mt-0.5 truncate max-w-[78px]">
            {activeItem ? activeItem.shortLabel || activeItem.label : centerLabel}
          </span>
        </div>
      </div>

      {/* Interactive Legend */}
      <div className="flex-1 w-full space-y-2">
        {data.map((item, idx) => {
          const c = PALETTE[idx % PALETTE.length]
          const isHovered = hoveredIdx === idx
          return (
            <div
              key={item.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onClick={() => setHoveredIdx(isHovered ? null : idx)}
              className={`px-3 py-2 rounded-[8px] flex items-center justify-between gap-2 text-[12.5px] cursor-pointer transition-colors ${
                isHovered
                  ? 'bg-[#F3F6FA] ring-1 ring-[#2FB974]/30'
                  : 'bg-[#F9FAFB]'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: c.solid }}
                />
                <span className="font-semibold text-[#1F2937] truncate">
                  {item.label}
                </span>
              </span>
              <span className="font-bold text-[#111827] shrink-0">
                {item.tooltip}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/**
 * Advanced Concentric Activity-Ring Circular Bar Chart with interactive hover.
 */
function AdvancedCircularRingsChart({ items, centerValue, centerLabel }) {
  const [hoveredIdx, setHoveredIdx] = useState(null)
  const size = 232
  const center = size / 2
  const maxRadius = 98
  const strokeWidth = 13
  const gap = 19

  const activeItem = hoveredIdx !== null ? items[hoveredIdx] : null

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <defs>
            {items.map((item, idx) => (
              <linearGradient
                key={item.label}
                id={`ring-grad-${idx}-${item.label.replace(/\W/g, '')}`}
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor={item.startColor} />
                <stop offset="100%" stopColor={item.endColor} />
              </linearGradient>
            ))}
          </defs>

          {items.map((item, idx) => {
            const radius = Math.max(28, maxRadius - idx * gap)
            const circumference = 2 * Math.PI * radius
            const pct = Math.max(0, Math.min(100, item.percent))
            const dashOffset = circumference - (pct / 100) * circumference
            const isHovered = hoveredIdx === idx
            const gradId = `ring-grad-${idx}-${item.label.replace(/\W/g, '')}`

            return (
              <g
                key={item.label}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => setHoveredIdx(isHovered ? null : idx)}
                className="cursor-pointer"
              >
                <circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke="#EEF0F4"
                  strokeWidth={strokeWidth}
                />
                <circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={`url(#${gradId})`}
                  strokeWidth={isHovered ? strokeWidth + 2.5 : strokeWidth}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  transform={`rotate(-90 ${center} ${center})`}
                  opacity={hoveredIdx === null || isHovered ? 1 : 0.45}
                  style={{ transition: 'all 0.35s ease' }}
                />
              </g>
            )
          })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-4 text-center">
          <span className="text-[22px] font-bold text-[#111827] leading-tight">
            {activeItem ? activeItem.displayValue : centerValue}
          </span>
          <span className="text-[11px] font-medium text-[#6B7280] mt-0.5 truncate max-w-[90px]">
            {activeItem ? activeItem.label : centerLabel}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5">
        {items.map((item, idx) => {
          const isHovered = hoveredIdx === idx
          return (
            <div
              key={item.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onClick={() => setHoveredIdx(isHovered ? null : idx)}
              className={`px-3 py-2.5 rounded-[8px] flex items-center justify-between gap-3 text-[13px] cursor-pointer transition-colors ${
                isHovered
                  ? 'bg-[#F3F6FA] ring-1 ring-[#2FB974]/30'
                  : 'bg-[#F9FAFB]'
              }`}
            >
              <span className="flex items-center gap-2 text-[#374151] min-w-0">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: item.endColor }}
                />
                <span className="truncate font-semibold">{item.label}</span>
              </span>
              <span className="font-bold text-[#111827] shrink-0">
                {item.displayValue}{' '}
                <span className="text-[11.5px] font-normal text-[#6B7280]">
                  ({Math.round(item.percent)}%)
                </span>
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/**
 * Precision Circular Gauge Chart with Perimeter Ticks for CNG Tank Utilization.
 */
function CircularTankGauge({ remainingKg, usedKg, capacityKg }) {
  const size = 224
  const center = size / 2
  const radius = 84
  const strokeWidth = 15
  const circumference = 2 * Math.PI * radius
  const pct =
    capacityKg > 0
      ? Math.max(0, Math.min(100, Math.round((remainingKg / capacityKg) * 100)))
      : 0
  const dashOffset = circumference - (pct / 100) * circumference
  const isLow = pct < 20

  const ticks = Array.from({ length: 24 }, (_, i) => i * 15)

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <defs>
            <linearGradient id="tank-gauge-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isLow ? '#F87171' : '#34D399'} />
              <stop offset="100%" stopColor={isLow ? '#DC2626' : '#059669'} />
            </linearGradient>
          </defs>

          {/* Outer Dial Tick Marks */}
          {ticks.map((deg) => {
            const p1 = polarToCartesian(center, center, 102, deg)
            const p2 = polarToCartesian(center, center, 107, deg)
            return (
              <line
                key={deg}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="#CBD5E1"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            )
          })}

          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#EEF0F4"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="url(#tank-gauge-grad)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform={`rotate(-90 ${center} ${center})`}
            style={{ transition: 'stroke-dashoffset 0.6s ease' }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span
            className={`text-[26px] font-bold leading-tight ${
              isLow ? 'text-[#DC2626]' : 'text-[#2FB974]'
            }`}
          >
            {pct}%
          </span>
          <span className="text-[11.5px] font-medium text-[#6B7280]">
            CNG Left
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5">
        <div className="px-3.5 py-2.5 rounded-[8px] bg-[#EAF9F1] flex items-center justify-between text-[13px]">
          <span className="font-semibold text-[#1F7A4F]">Remaining CNG</span>
          <span className="font-bold text-[#1F7A4F]">{remainingKg} kg</span>
        </div>
        <div className="px-3.5 py-2.5 rounded-[8px] bg-blue-50 flex items-center justify-between text-[13px]">
          <span className="font-semibold text-[#1D4ED8]">Used CNG</span>
          <span className="font-bold text-[#1D4ED8]">{usedKg} kg</span>
        </div>
        <div className="px-3.5 py-2.5 rounded-[8px] bg-[#F9FAFB] flex items-center justify-between text-[13px]">
          <span className="font-semibold text-[#4B5563]">Tank Capacity</span>
          <span className="font-bold text-[#111827]">{capacityKg} kg</span>
        </div>
      </div>
    </div>
  )
}

export default function OwnerAnalyticsPage() {
  const [orders, setOrders] = useState(loadOwnerOrders)
  const [workers, setWorkers] = useState(loadOwnerWorkers)
  const [tankStock, setTankStock] = useState(getStationTankStock)
  const [fuelPrice, setFuelPrice] = useState(getOwnerFuelPrice)
  const [slotMetric, setSlotMetric] = useState('orders')

  useEffect(() => {
    const sync = () => {
      setOrders(loadOwnerOrders())
      setWorkers(loadOwnerWorkers())
      setTankStock(getStationTankStock())
      setFuelPrice(getOwnerFuelPrice())
    }
    sync()
    window.addEventListener('cng-bookings-updated', sync)
    window.addEventListener('cng-workers-updated', sync)
    window.addEventListener('cng-station-status-updated', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('cng-bookings-updated', sync)
      window.removeEventListener('cng-workers-updated', sync)
      window.removeEventListener('cng-station-status-updated', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const filledOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.status === 'CNG Filled' || o.status === 'Completed'
      ),
    [orders]
  )
  const placedCount = orders.filter((o) => o.status === 'Placed').length
  const cancelledCount = orders.filter((o) => o.status === 'Cancelled').length
  const totalOrders = orders.length

  const totalRevenue = filledOrders.reduce(
    (sum, o) => sum + Number(o.amount || 0),
    0
  )
  const completionRate =
    totalOrders > 0 ? Math.round((filledOrders.length / totalOrders) * 100) : 0

  const slotPolarData = useMemo(() => {
    const map = {}
    orders.forEach((o) => {
      const slot = `${o.slotStart || '10'}-${o.slotEnd || '11'}`
      if (!map[slot]) map[slot] = { count: 0, revenue: 0 }
      map[slot].count += 1
      if (o.status === 'CNG Filled' || o.status === 'Completed') {
        map[slot].revenue += Number(o.amount || 0)
      }
    })
    return Object.entries(map)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([slot, info]) => ({
        label: `Slot ${slot}`,
        shortLabel: slot,
        value: slotMetric === 'revenue' ? info.revenue : info.count,
        tooltip: `${info.count} orders • ₹${info.revenue}`,
      }))
  }, [orders, slotMetric])

  const statusRingItems = [
    {
      label: 'CNG Filled',
      displayValue: filledOrders.length,
      percent: totalOrders > 0 ? (filledOrders.length / totalOrders) * 100 : 0,
      startColor: '#34D399',
      endColor: '#059669',
    },
    {
      label: 'Placed (Queue)',
      displayValue: placedCount,
      percent: totalOrders > 0 ? (placedCount / totalOrders) * 100 : 0,
      startColor: '#FBBF24',
      endColor: '#D97706',
    },
    {
      label: 'Cancelled',
      displayValue: cancelledCount,
      percent: totalOrders > 0 ? (cancelledCount / totalOrders) * 100 : 0,
      startColor: '#9CA3AF',
      endColor: '#6B7280',
    },
  ]

  const totalScans = workers.reduce(
    (sum, w) => sum + (Number(w.qrScans) || 0),
    0
  )
  const workerPolarData = useMemo(
    () =>
      workers.map((w) => ({
        label: w.name,
        shortLabel: w.name,
        value: Number(w.qrScans) || 0,
        tooltip: `${w.qrScans || 0} scans • ₹${w.revenueCollected || 0}`,
      })),
    [workers]
  )

  return (
    <OwnerLayout>
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-10 h-10 rounded-[10px] bg-[#EAF9F1] text-[#2FB974] flex items-center justify-center">
            <PieChartIcon size={20} />
          </span>
          <div>
            <h1 className="text-[22px] font-bold text-[#1F2937] leading-tight">
              Circular Analytics Board
            </h1>
            <p className="text-[12.5px] text-[#6B7280]">
              Interactive polar &amp; multi-ring circular bar charts (hover segments to inspect)
            </p>
          </div>
        </div>
      </div>

      {/* Top KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-[12px] p-4 border border-[#EEF0F4] shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-[12px] font-medium text-[#6B7280]">Revenue</p>
            <p className="text-[21px] font-bold text-[#5B5CE6] mt-0.5">
              ₹{totalRevenue}
            </p>
          </div>
          <span className="w-9 h-9 rounded-[8px] bg-indigo-50 text-[#5B5CE6] flex items-center justify-center">
            <IndianRupee size={18} />
          </span>
        </div>

        <div className="bg-white rounded-[12px] p-4 border border-[#EEF0F4] shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-[12px] font-medium text-[#6B7280]">Completion</p>
            <p className="text-[21px] font-bold text-[#2FB974] mt-0.5">
              {completionRate}%
            </p>
          </div>
          <span className="w-9 h-9 rounded-[8px] bg-[#EAF9F1] text-[#2FB974] flex items-center justify-center">
            <CheckCircle2 size={18} />
          </span>
        </div>

        <div className="bg-white rounded-[12px] p-4 border border-[#EEF0F4] shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-[12px] font-medium text-[#6B7280]">CNG Used</p>
            <p className="text-[21px] font-bold text-[#1677FF] mt-0.5">
              {tankStock.usedKg} kg
            </p>
          </div>
          <span className="w-9 h-9 rounded-[8px] bg-blue-50 text-[#1677FF] flex items-center justify-center">
            <Fuel size={18} />
          </span>
        </div>

        <div className="bg-white rounded-[12px] p-4 border border-[#EEF0F4] shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-[12px] font-medium text-[#6B7280]">Rate / kg</p>
            <p className="text-[21px] font-bold text-[#D97706] mt-0.5">
              ₹{fuelPrice}
            </p>
          </div>
          <span className="w-9 h-9 rounded-[8px] bg-amber-50 text-[#D97706] flex items-center justify-center">
            <Users size={18} />
          </span>
        </div>
      </div>

      {/* Circular Analytics Board Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
        {/* Card 1: 360° Polar Radial Bar Chart - Time Slots */}
        <div className="bg-white rounded-[14px] shadow-[0_4px_20px_rgba(15,23,42,0.05)] border border-[#EEF0F4] p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-[16px] font-bold text-[#111827]">
                Peak Time Slots (Polar Bar)
              </h2>
              <p className="text-[12px] text-[#6B7280]">
                360° radial bar chart by slot demand &amp; revenue
              </p>
            </div>

            <div className="inline-flex rounded-[8px] bg-[#F3F4F6] p-0.5 text-[11.5px] font-semibold">
              <button
                type="button"
                onClick={() => setSlotMetric('orders')}
                className={`px-2.5 py-1 rounded-[6px] border-0 cursor-pointer transition ${
                  slotMetric === 'orders'
                    ? 'bg-white text-[#111827] shadow-2xs'
                    : 'bg-transparent text-[#6B7280]'
                }`}
              >
                Orders
              </button>
              <button
                type="button"
                onClick={() => setSlotMetric('revenue')}
                className={`px-2.5 py-1 rounded-[6px] border-0 cursor-pointer transition ${
                  slotMetric === 'revenue'
                    ? 'bg-white text-[#111827] shadow-2xs'
                    : 'bg-transparent text-[#6B7280]'
                }`}
              >
                Revenue (₹)
              </button>
            </div>
          </div>

          <PolarRadialBarChart
            data={slotPolarData}
            centerValue={slotMetric === 'revenue' ? `₹${totalRevenue}` : totalOrders}
            centerLabel={slotMetric === 'revenue' ? 'Revenue' : 'All Slots'}
            valuePrefix={slotMetric === 'revenue' ? '₹' : ''}
            emptyText="Book slots to populate the radial slot chart."
          />
        </div>

        {/* Card 2: Multi-Ring Concentric Circular Bar Chart - Booking Status */}
        <div className="bg-white rounded-[14px] shadow-[0_4px_20px_rgba(15,23,42,0.05)] border border-[#EEF0F4] p-4 sm:p-6">
          <div className="mb-5">
            <h2 className="text-[16px] font-bold text-[#111827]">
              Booking Status Rings
            </h2>
            <p className="text-[12px] text-[#6B7280]">
              Concentric circular bars for filled, placed, and cancelled orders
            </p>
          </div>
          <AdvancedCircularRingsChart
            items={statusRingItems}
            centerValue={totalOrders}
            centerLabel="Total Orders"
          />
        </div>

        {/* Card 3: Precision Circular Tank Gauge */}
        <div className="bg-white rounded-[14px] shadow-[0_4px_20px_rgba(15,23,42,0.05)] border border-[#EEF0F4] p-4 sm:p-6">
          <div className="mb-5">
            <h2 className="text-[16px] font-bold text-[#111827]">
              CNG Tank Circular Gauge
            </h2>
            <p className="text-[12px] text-[#6B7280]">
              Live tank remaining vs used CNG capacity
            </p>
          </div>
          <CircularTankGauge
            remainingKg={tankStock.remainingKg}
            usedKg={tankStock.usedKg}
            capacityKg={tankStock.capacityKg}
          />
        </div>

        {/* Card 4: 360° Polar Radial Bar Chart - Worker Performance */}
        <div className="bg-white rounded-[14px] shadow-[0_4px_20px_rgba(15,23,42,0.05)] border border-[#EEF0F4] p-4 sm:p-6">
          <div className="mb-5">
            <h2 className="text-[16px] font-bold text-[#111827]">
              Worker Performance (Polar Bar)
            </h2>
            <p className="text-[12px] text-[#6B7280]">
              Verified QR scans and ₹ collected per worker
            </p>
          </div>
          <PolarRadialBarChart
            data={workerPolarData}
            centerValue={totalScans}
            centerLabel="Total Scans"
            emptyText="Add workers to see circular scan analytics."
          />
        </div>
      </div>
    </OwnerLayout>
  )
}
