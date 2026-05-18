'use client'

import React from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Check, Minus } from 'lucide-react'

const rows = [
  {
    feature: 'Best for',
    neamx: 'YouTube thumbnails, specifically',
    chatgpt: 'Everything, generally',
    canva: 'Designing from scratch',
    type: 'text' as const,
  },
  {
    feature: 'Thumbnail speed',
    neamx: '60 seconds',
    chatgpt: '5–10 mins of prompting',
    canva: '20–40 mins designing',
    type: 'text' as const,
  },
  {
    feature: 'YouTube-optimized',
    neamx: true,
    chatgpt: false,
    canva: false,
    type: 'bool' as const,
  },
  {
    feature: 'Face integration',
    neamx: 'Automatic',
    chatgpt: 'Basic',
    canva: 'Manual',
    type: 'text' as const,
  },
  {
    feature: 'Niche-trained AI',
    neamx: true,
    chatgpt: false,
    canva: false,
    type: 'bool' as const,
  },
  {
    feature: 'Requires design skills',
    neamx: 'No',
    chatgpt: 'Some',
    canva: 'Yes',
    type: 'text' as const,
  },
]

const tools = [
  { key: 'neamx', label: 'NeamX', highlight: true },
  { key: 'chatgpt', label: 'ChatGPT', highlight: false },
  { key: 'canva', label: 'Canva', highlight: false },
] as const

type ToolKey = (typeof tools)[number]['key']

function CellValue({ value, isHighlight }: { value: string | boolean; isHighlight: boolean }) {
  if (typeof value === 'boolean') {
    return value ? (
      <div className={`inline-flex p-1.5 rounded-full ${isHighlight ? 'bg-[#22C55E]/15' : 'bg-black/5'}`}>
        <Check className={`w-4 h-4 ${isHighlight ? 'text-[#22C55E]' : 'text-gray-400'}`} />
      </div>
    ) : (
      <div className="inline-flex p-1.5 rounded-full bg-black/[0.03]">
        <Minus className="w-4 h-4 text-gray-300" />
      </div>
    )
  }
  return (
    <span className={`text-sm text-center font-medium ${isHighlight ? 'text-[#0A0A0A]' : 'text-[#A1A1AA]'}`}>
      {value}
    </span>
  )
}

const ComparisonSection: React.FC = () => {
  return (
    <section className="py-10 md:py-16 bg-white/90 relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-[#FF2D87]/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-8 md:mb-16"
        >
          <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tight mb-2 md:mb-4 text-[#0A0A0A]">
            Pick the right tool for the job.
          </h2>
          <p className="text-[#A1A1AA] text-sm md:text-lg max-w-2xl mx-auto leading-relaxed px-2 sm:px-0">
            ChatGPT is better for general tasks. Canva is better for full design control.{' '}
            NeamX is built for one thing:{' '}
            <span className="text-[#0A0A0A] font-medium">YouTube thumbnails, fast, for non-designers.</span>
          </p>
        </motion.div>

        {/* ── Mobile: feature cards ── */}
        <div className="md:hidden flex flex-col gap-3 max-w-lg mx-auto">
          {rows.map((row, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-30px' }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="rounded-2xl border border-black/[0.06] bg-white overflow-hidden shadow-sm"
            >
              {/* Feature label */}
              <div className="px-4 py-2.5 bg-black/[0.02] border-b border-black/[0.05]">
                <span className="text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider">{row.feature}</span>
              </div>

              {/* 3-column comparison row */}
              <div className="grid grid-cols-3 divide-x divide-black/[0.05]">
                {tools.map((tool) => {
                  const val = row[tool.key as ToolKey]
                  return (
                    <div
                      key={tool.key}
                      className={`flex flex-col items-center gap-1.5 px-2 py-3 ${tool.highlight ? 'bg-[#FF2D87]/[0.04]' : ''}`}
                    >
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${tool.highlight ? 'text-[#FF2D87]' : 'text-gray-400'}`}>
                        {tool.label}
                      </span>
                      <CellValue value={val as string | boolean} isHighlight={tool.highlight} />
                    </div>
                  )
                })}
              </div>
            </motion.div>
          ))}
        </div>

        {/* ── Desktop: table ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="hidden md:block max-w-4xl mx-auto"
        >
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-black/[0.06]">
                <th className="text-left px-5 py-5 text-sm font-medium text-[#A1A1AA] w-[180px]" />
                {tools.map((tool) => (
                  <th key={tool.key} className="px-5 py-5 text-center">
                    <div className="flex flex-col items-center gap-1.5">
                      <span
                        className={`text-base font-bold ${tool.highlight
                          ? 'text-transparent bg-clip-text bg-gradient-to-r from-[#FF2D87] to-[#FF4D9E]'
                          : 'text-[#A1A1AA]'
                          }`}
                      >
                        {tool.label}
                      </span>
                      {tool.highlight && (
                        <span className="text-[9px] font-bold uppercase tracking-widest text-[#FF2D87] bg-[#FF2D87]/10 px-2 py-0.5 rounded-full border border-[#FF2D87]/20">
                          You are here
                        </span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.04]">
              {rows.map((row, i) => (
                <tr key={i} className="hover:bg-black/[0.015] transition-colors">
                  <td className="px-5 py-4 text-sm text-[#0A0A0A] font-medium">{row.feature}</td>
                  {tools.map((tool) => {
                    const val = row[tool.key as ToolKey]
                    return (
                      <td key={tool.key} className="px-5 py-4 text-center">
                        <CellValue value={val as string | boolean} isHighlight={tool.highlight} />
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mt-8 md:mt-14"
        >
          <Link href="/thumbnail">
            <button className="group inline-flex items-center gap-2 px-6 md:px-7 py-3 md:py-3.5 bg-[#FF2D87] hover:bg-[#FF4D9E] text-white font-bold text-sm md:text-base rounded-full transition-all duration-300 shadow-lg shadow-[#FF2D87]/20 hover:scale-105">
              Try NeamX Now
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </Link>
        </motion.div>

      </div>
    </section>
  )
}

export default ComparisonSection
