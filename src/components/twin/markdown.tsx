'use client'

import { memo } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { ExternalLink } from '../ui/external-link'

/** Markdown styled to match the site. Raw HTML from the model is never rendered. */
const components: Components = {
  p: ({ children }) => (
    <p className="my-2.5 first:mt-0 last:mb-0">{children}</p>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-white">{children}</strong>
  ),
  em: ({ children }) => <em className="text-paper/90 italic">{children}</em>,
  a: ({ href, children }) => {
    const Anchor = href?.startsWith('http') ? ExternalLink : 'a'
    return (
      <Anchor
        href={href}
        className="text-white underline decoration-white/30 underline-offset-[3px] transition-colors hover:decoration-white/70"
      >
        {children}
      </Anchor>
    )
  },
  ul: ({ children }) => (
    <ul className="marker:text-faint my-3 list-disc space-y-1.5 pl-5">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="marker:text-muted my-3 list-decimal space-y-1.5 pl-5">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="pl-0.5">{children}</li>,
  h1: ({ children }) => (
    <h3 className="mt-4 mb-2 text-[1.125rem] font-medium tracking-[-0.02em]">
      {children}
    </h3>
  ),
  h2: ({ children }) => (
    <h3 className="mt-4 mb-2 text-[1.0625rem] font-medium tracking-[-0.02em]">
      {children}
    </h3>
  ),
  h3: ({ children }) => (
    <h4 className="mt-4 mb-1.5 text-[0.9375rem] font-semibold">{children}</h4>
  ),
  h4: ({ children }) => (
    <h4 className="mt-3 mb-1 text-[0.9375rem] font-semibold">{children}</h4>
  ),
  blockquote: ({ children }) => (
    <blockquote className="text-paper/80 my-3 border-l border-white/20 pl-4">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-4 border-white/10" />,
  code: ({ children, className }) =>
    className ? (
      <code className={`${className} font-mono text-[0.8125rem]`}>
        {children}
      </code>
    ) : (
      <code className="text-paper rounded-md bg-white/[0.07] px-1.5 py-0.5 font-mono text-[0.8125em]">
        {children}
      </code>
    ),
  pre: ({ children }) => (
    <pre className="my-3 overflow-x-auto rounded-xl border border-white/[0.07] bg-black/40 p-3.5 leading-relaxed">
      {children}
    </pre>
  ),
  table: ({ children }) => (
    <div className="my-3 overflow-x-auto rounded-xl border border-white/8">
      <table className="w-full border-collapse text-left text-[0.8125rem]">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="text-muted bg-white/4">{children}</thead>
  ),
  th: ({ children }) => <th className="px-3 py-2 font-medium">{children}</th>,
  td: ({ children }) => (
    <td className="border-t border-white/6 px-3 py-2 align-top">{children}</td>
  ),
}

export const Markdown = memo(function Markdown({ text }: { text: string }) {
  return (
    <div className="text-paper/90 text-[0.9375rem] leading-relaxed">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {text}
      </ReactMarkdown>
    </div>
  )
})
