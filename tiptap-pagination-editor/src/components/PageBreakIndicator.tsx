import { PAGE } from '@/lib/constants'

interface PageBreakIndicatorProps {
  position: number    // Y position in pixels (relative to content area)
  pageNumber: number  // The page number that starts after this break
}

/**
 * Visual indicator for page breaks
 *
 * This component creates a realistic page break with:
 * 1. White bottom margin area (simulating end of previous page)
 * 2. Gray gap between pages
 * 3. White top margin area (simulating start of next page)
 *
 * This ensures content appears properly spaced on each page.
 */
export function PageBreakIndicator({ position, pageNumber }: PageBreakIndicatorProps) {
  // Total height includes: bottom margin + visual gap + top margin
  const breakHeight = PAGE.MARGIN_PX + PAGE.GAP_PX + PAGE.MARGIN_PX;

  return (
    <div
      className="absolute left-0 right-0 pointer-events-none z-10"
      style={{
        top: `${position}px`,
        height: `${breakHeight}px`,
        marginLeft: `-${PAGE.MARGIN_PX}px`,
        marginRight: `-${PAGE.MARGIN_PX}px`,
      }}
    >
      {/* Bottom margin of previous page (white) */}
      <div
        style={{
          height: `${PAGE.MARGIN_PX}px`,
          background: PAGE.PAGE_COLOR,
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        }}
      />

      {/* Gap between pages (gray with page number) */}
      <div
        className="flex items-center justify-center"
        style={{
          height: `${PAGE.GAP_PX}px`,
          background: PAGE.BACKGROUND_COLOR,
        }}
      >
        <span className="bg-white px-3 py-1 rounded text-xs text-gray-500 shadow-sm border border-gray-200">
          Page {pageNumber}
        </span>
      </div>

      {/* Top margin of next page (white) */}
      <div
        style={{
          height: `${PAGE.MARGIN_PX}px`,
          background: PAGE.PAGE_COLOR,
          boxShadow: '0 -4px 6px -1px rgba(0, 0, 0, 0.1)',
        }}
      />
    </div>
  )
}
