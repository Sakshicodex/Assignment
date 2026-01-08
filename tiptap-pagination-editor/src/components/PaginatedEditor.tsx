'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import Placeholder from '@tiptap/extension-placeholder'
import { Toolbar } from './Toolbar'
import { usePagination } from '@/hooks/usePagination'
import { PAGE } from '@/lib/constants'

/**
 * PaginatedEditor - Main component for the document editor with real-time pagination
 *
 * Architecture:
 * - Single continuous Tiptap editor that grows with content
 * - Page separators (margins + gap) inserted as visual overlays
 * - Overlays cover content at page boundaries to create margin effect
 */
export function PaginatedEditor() {
  // Initialize Tiptap editor with required extensions
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
        alignments: ['left', 'center', 'right', 'justify'],
        defaultAlignment: 'left',
      }),
      Placeholder.configure({
        placeholder: 'Start typing your document...',
      }),
    ],
    content: '',
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose lg:prose-lg focus:outline-none max-w-none',
        style: `min-height: ${PAGE.CONTENT_HEIGHT_PX}px;`,
      },
    },
    immediatelyRender: false,
  })

  // Get pagination state from custom hook
  const { pageCount } = usePagination(editor)

  // Height of each page break (bottom margin + gap + top margin)
  const breakHeight = PAGE.MARGIN_PX * 2 + PAGE.GAP_PX

  // Calculate page break positions for overlays
  // Breaks appear after each page's content, accounting for previous breaks
  const pageBreaks = []
  for (let i = 1; i < pageCount; i++) {
    // Position is cumulative: content heights + previous breaks
    const position = i * PAGE.CONTENT_HEIGHT_PX + (i - 1) * breakHeight
    pageBreaks.push({
      position,
      pageNumber: i + 1,
    })
  }

  // Total height of document including all page breaks
  const totalHeight = pageCount * PAGE.HEIGHT_PX + (pageCount - 1) * PAGE.GAP_PX

  return (
    <div className="min-h-screen flex flex-col" style={{ background: PAGE.BACKGROUND_COLOR }}>
      {/* Toolbar - sticky at top */}
      <Toolbar editor={editor} pageCount={pageCount} />

      {/* Page container - scrollable area */}
      <div className="flex-1 overflow-auto py-8">
        <div className="flex justify-center px-4">
          {/* Document container */}
          <div
            className="bg-white shadow-lg relative"
            style={{
              width: PAGE.WIDTH_PX,
              minHeight: totalHeight,
              boxShadow: PAGE.SHADOW,
            }}
          >
            {/* Content area with padding */}
            <div
              className="relative"
              style={{
                padding: PAGE.MARGIN_PX,
              }}
            >
              {/* Editor content */}
              <div
                style={{
                  width: PAGE.CONTENT_WIDTH_PX,
                  minHeight: PAGE.CONTENT_HEIGHT_PX,
                }}
              >
                <EditorContent
                  editor={editor}
                  className="editor-content"
                />
              </div>

              {/* Page break overlays - these cover content to create margin effect */}
              {pageBreaks.map((breakInfo, index) => (
                <div
                  key={index}
                  className="absolute left-0 right-0 pointer-events-none z-10"
                  style={{
                    top: `${breakInfo.position + PAGE.MARGIN_PX}px`,
                    height: `${breakHeight}px`,
                  }}
                >
                  {/* Bottom margin of ending page (white) */}
                  <div
                    style={{
                      height: PAGE.MARGIN_PX,
                      background: '#ffffff',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    }}
                  />
                  {/* Gap between pages (gray with page number) */}
                  <div
                    className="flex items-center justify-center"
                    style={{
                      height: PAGE.GAP_PX,
                      background: PAGE.BACKGROUND_COLOR,
                    }}
                  >
                    <span className="bg-white px-3 py-1 rounded text-xs text-gray-500 shadow-sm border border-gray-200">
                      Page {breakInfo.pageNumber}
                    </span>
                  </div>
                  {/* Top margin of new page (white) */}
                  <div
                    style={{
                      height: PAGE.MARGIN_PX,
                      background: '#ffffff',
                      boxShadow: '0 -4px 6px -1px rgba(0, 0, 0, 0.1)',
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Page 1 indicator */}
            <div
              className="absolute left-0 right-0 flex justify-center pointer-events-none"
              style={{ top: PAGE.HEIGHT_PX - 30 }}
            >
              <span className="text-xs text-gray-400">
                Page 1 of {pageCount}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
