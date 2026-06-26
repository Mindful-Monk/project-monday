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
      <div className={`inline-flex p-1.5 rounded-full ${isHighlight ? 'bg-[#22C55E]/15' : 'bg-white/5'}`}>
        <Check className={`w-4 h-4 ${isHighlight ? 'text-[#22C55E]' : 'text-gray-500'}`} />
      </div>
    ) : (
      <div className="inline-flex p-1.5 rounded-full bg-white/[0.03]">
        <Minus className="w-4 h-4 text-gray-600" />
      </div>
    )
  }
  return (
    <span className={`text-sm text-center font-medium ${isHighlight ? 'text-white' : 'text-gray-400'}`}>
      {value}
    </span>
  )
}

const ComparisonSection: React.FC = () => {
  return (
    <section className="py-12 md:py-20 bg-[#0A0A0A] border-t border-b border-white/[0.04] relative overflow-hidden">
      {/* Background radial gradient */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-[#FF2D87]/5 rounded-full blur-[130px] pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10 md:mb-18"
        >
          <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tight mb-3 md:mb-5 text-white">
            Pick the right tool for the job.
          </h2>
          <p className="text-gray-400 text-sm md:text-lg max-w-2xl mx-auto leading-relaxed px-2 sm:px-0">
            ChatGPT is better for general tasks. Canva is better for full design control.{' '}
            NeamX is built for one thing:{' '}
            <span className="text-[#FF4D9E] font-semibold">YouTube thumbnails, fast, for non-designers.</span>
          </p>
        </motion.div>

        {/* ── Mobile: feature cards ── */}
        <div className="md:hidden flex flex-col gap-4 max-w-lg mx-auto">
          {rows.map((row, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-30px' }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="rounded-2xl border border-white/[0.06] bg-[#121212]/60 backdrop-blur-md overflow-hidden shadow-xl"
            >
              {/* Feature label */}
              <div className="px-4 py-3 bg-white/[0.02] border-b border-white/[0.05]">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{row.feature}</span>
              </div>

              {/* 3-column comparison row */}
              <div className="grid grid-cols-3 divide-x divide-white/[0.05]">
                {tools.map((tool) => {
                  const val = row[tool.key as ToolKey]
                  return (
                    <div
                      key={tool.key}
                      className={`flex flex-col items-center gap-1.5 px-2 py-3.5 ${tool.highlight ? 'bg-[#FF2D87]/[0.02]' : ''}`}
                    >
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${tool.highlight ? 'text-[#FF2D87]' : 'text-gray-500'}`}>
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
          className="hidden md:block max-w-4xl mx-auto bg-[#121212]/40 backdrop-blur-md rounded-3xl border border-white/[0.06] p-6 shadow-2xl"
        >
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-white/[0.06]">
                <th className="text-left px-5 py-5 text-sm font-medium text-gray-500 w-[200px]" />
                {tools.map((tool) => (
                  <th key={tool.key} className="px-5 py-5 text-center">
                    <div className="flex flex-col items-center gap-1.5">
                      <span
                        className={`text-base font-bold ${tool.highlight
                          ? 'text-transparent bg-clip-text bg-gradient-to-r from-[#FF2D87] to-[#FF4D9E]'
                          : 'text-gray-400'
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
            <tbody className="divide-y divide-white/[0.04]">
              {rows.map((row, i) => (
                <tr key={i} className="hover:bg-white/[0.015] transition-colors">
                  <td className="px-5 py-5 text-sm text-white font-medium">{row.feature}</td>
                  {tools.map((tool) => {
                    const val = row[tool.key as ToolKey]
                    return (
                      <td key={tool.key} className="px-5 py-5 text-center">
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
          className="text-center mt-10 md:mt-16"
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
