import { useState, useEffect, useCallback, useRef } from 'react'
import { Editor } from '@tiptap/react'
import { PAGE } from '@/lib/constants'

/**
 * Debounce utility function
 */
function debounce<T extends (...args: unknown[]) => void>(
  fn: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null

  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId)
    }
    timeoutId = setTimeout(() => {
      fn(...args)
      timeoutId = null
    }, wait)
  }
}

export interface PaginationState {
  pageCount: number
  contentHeight: number
}

// Height of each page break space (bottom margin + gap + top margin)
const BREAK_HEIGHT = PAGE.MARGIN_PX * 2 + PAGE.GAP_PX

/**
 * Custom hook for calculating pagination and handling page breaks
 *
 * This hook:
 * 1. Measures the actual rendered height of the editor content
 * 2. Detects elements that would cross page boundaries
 * 3. Adds padding to push those elements to the next page
 * 4. Updates in real-time as content changes
 */
export function usePagination(editor: Editor | null): PaginationState {
  const [pageCount, setPageCount] = useState(1)
  const [contentHeight, setContentHeight] = useState(0)
  const observerRef = useRef<ResizeObserver | null>(null)
  const isAdjustingRef = useRef(false)

  const calculatePagination = useCallback(() => {
    if (!editor || !editor.view || isAdjustingRef.current) return

    const editorElement = editor.view.dom as HTMLElement

    // First, clear any existing pagination margins
    isAdjustingRef.current = true
    const allElements = editorElement.querySelectorAll('[data-page-break-margin]')
    allElements.forEach((el) => {
      const htmlEl = el as HTMLElement
      htmlEl.style.marginTop = ''
      htmlEl.removeAttribute('data-page-break-margin')
    })

    // Wait for layout to settle after clearing
    requestAnimationFrame(() => {
      // Calculate page breaks and add margins where needed
      const blockElements = Array.from(
        editorElement.querySelectorAll('p, h1, h2, h3, blockquote, hr, ul, ol')
      ) as HTMLElement[]

      const editorRect = editorElement.getBoundingClientRect()
      let cumulativeMargin = 0

      blockElements.forEach((htmlEl) => {
        const rect = htmlEl.getBoundingClientRect()

        // Calculate element position relative to editor (accounting for previously added margins)
        const elementTop = rect.top - editorRect.top
        const elementBottom = rect.bottom - editorRect.top

        // Find which page this element starts on
        let pageEnd = PAGE.CONTENT_HEIGHT_PX
        while (pageEnd + cumulativeMargin < elementTop) {
          pageEnd += PAGE.CONTENT_HEIGHT_PX
        }

        // Adjust pageEnd for cumulative margins from previous page breaks
        const adjustedPageEnd = pageEnd + cumulativeMargin

        // Check if element crosses this page boundary
        if (elementTop < adjustedPageEnd && elementBottom > adjustedPageEnd) {
          // Element crosses boundary - add margin to push it to next page
          const marginNeeded = adjustedPageEnd - elementTop + BREAK_HEIGHT

          htmlEl.style.marginTop = `${marginNeeded}px`
          htmlEl.setAttribute('data-page-break-margin', 'true')
          cumulativeMargin += marginNeeded
        }
      })

      // Calculate final content height and page count
      const finalHeight = editorElement.scrollHeight

      // Simple page count calculation
      const pages = Math.max(1, Math.ceil(finalHeight / (PAGE.CONTENT_HEIGHT_PX + BREAK_HEIGHT)))

      setContentHeight(finalHeight)
      setPageCount(pages)
      isAdjustingRef.current = false
    })
  }, [editor])

  useEffect(() => {
    if (!editor) return

    const debouncedCalculate = debounce(calculatePagination, 150)

    const handleUpdate = () => {
      debouncedCalculate()
    }

    editor.on('update', handleUpdate)
    editor.on('create', calculatePagination)

    if (editor.view?.dom) {
      observerRef.current = new ResizeObserver(() => {
        debouncedCalculate()
      })
      observerRef.current.observe(editor.view.dom)
    }

    const initialTimeout = setTimeout(calculatePagination, 100)

    return () => {
      clearTimeout(initialTimeout)
      editor.off('update', handleUpdate)
      editor.off('create', calculatePagination)
      if (observerRef.current) {
        observerRef.current.disconnect()
      }
    }
  }, [editor, calculatePagination])

  return { pageCount, contentHeight }
}
