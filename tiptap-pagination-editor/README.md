# Tiptap Document Editor with Real-Time Pagination

A production-ready Tiptap-based document editor that displays content as distinct pages with real-time pagination, similar to Google Docs or Microsoft Word.

Built for **OpenSphere** as part of the Full-Stack Intern assignment.

## Live Demo

[Deploy link will be added after Vercel deployment]

## Features

- **Real-time Pagination**: Pages appear and update dynamically as you type
- **US Letter Format**: 8.5" × 11" pages with 1" margins (standard for USCIS submissions)
- **Print-Ready Output**: What you see is what you print
- **Rich Formatting**: Bold, italic, underline, headings, lists, alignment
- **Visual Page Breaks**: Clear separation between pages with page numbers
- **CSS Counter-based Page Numbers**: Automatic page numbering without JavaScript tracking

## Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Open http://localhost:3000
```

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Editor**: Tiptap v2 (built on ProseMirror)
- **Styling**: Tailwind CSS
- **Language**: TypeScript

---

## Approach to Calculating Page Breaks

### The Challenge

Pagination in rich text editors is notoriously difficult because:
1. Content height is dynamic and unpredictable
2. Selection and cursor must work seamlessly across page boundaries
3. Content reflow happens on every edit
4. Print output must match screen display exactly

### Research Summary

Before implementation, I evaluated multiple approaches:

| Approach | Verdict |
|----------|---------|
| Margin injection on content elements | Breaks measurement loops, causes cascading errors |
| Multiple editor instances per page | Selection breaks across pages, complex state sync |
| CSS Paged Media | Print-only, doesn't show in editor view |
| Schema-based page nodes | Complex, performance degrades with large docs |
| **Decoration widgets with CSS floats** | **Chosen - clean, performant, matches print** |

### Chosen Approach: ProseMirror Decorations with CSS Float Layout

**Key Insight**: Use ProseMirror's decoration system to inject "page markers" at document position 0. These markers use CSS `float: left` with `clear: both` to create vertical anchors that push content into page-sized regions.

```
┌─────────────────────────────────────────────────────────┐
│  ProseMirror Editor DOM                                  │
│  ┌─────────────────────────────────────────────────────┐│
│  │ [Decoration Widget at pos 0]                        ││
│  │   ├── Page Break 1 (float, margin-top: 960px)      ││
│  │   │     └── Footer | Gap | Header                  ││
│  │   ├── Page Break 2 (float, margin-top: 864px)      ││
│  │   │     └── Footer | Gap | Header                  ││
│  │   └── ...                                          ││
│  │                                                     ││
│  │ <p>Actual content flows after floated elements</p>  ││
│  │ <p>More content...</p>                              ││
│  └─────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────┘
```

### How It Works

#### 1. Page Count Calculation
```typescript
function calculatePageCount(view: EditorView, options: PaginationOptions): number {
  const contentHeight = options.pageHeight - options.marginTop - options.marginBottom

  // If pagination exists, measure overflow from last page break
  if (paginationExists) {
    const overflow = lastContentRect.bottom - lastPageBreakRect.bottom
    if (overflow > 0) {
      return currentPageCount + Math.ceil(overflow / contentHeight)
    }
  }

  // Initial: simple division
  return Math.ceil(editorDom.scrollHeight / contentHeight)
}
```

#### 2. Decoration Widget Creation
```typescript
const pageWidget = Decoration.widget(
  0,  // Position 0 = before all content
  (view) => {
    const pageCount = calculatePageCount(view, options)
    const container = document.createElement('div')

    for (let i = 0; i < pageCount; i++) {
      container.appendChild(createPageBreak(options, i === 0, i + 1))
    }

    return container
  },
  { side: -1 }  // Render before content at same position
)
```

#### 3. Float-Based Page Markers
```typescript
function createPageBreak(options, isFirstPage, pageNumber) {
  const page = document.createElement('div')
  page.style.float = 'left'
  page.style.clear = 'both'

  // First page: headerHeight + contentHeight
  // Other pages: just contentHeight
  page.style.marginTop = isFirstPage
    ? `calc(${pageHeaderHeight}px + ${pageContentHeight}px)`
    : `${pageContentHeight}px`

  // Visual break (footer + gap + header)
  const breaker = createVisualBreak(options)

  return container
}
```

#### 4. CSS Counter for Page Numbers
```css
.with-pagination {
  counter-reset: page-counter 1;
}
.with-pagination .page-break {
  counter-increment: page-counter;
}
.with-pagination .page-number::before {
  content: counter(page-counter);
}
```

#### 5. Line Break Clearing (Critical!)
```css
/* Makes content "clear" the floated page markers */
.with-pagination *:has(>br.ProseMirror-trailingBreak:only-child) {
  display: table;
  width: 100%;
}
```

### Why This Approach?

| Aspect | Our Approach (Decorations + Floats) | Alternative (Margin Injection) |
|--------|-------------------------------------|--------------------------------|
| Performance | O(1) page count calculation | O(n) - remeasure all elements |
| Selection | Native, works seamlessly | Can break across boundaries |
| Cursor | Just works | May appear in gaps |
| Coordinate System | Single, consistent | Shifts after each injection |
| Content Modification | None - decorations only | Modifies actual elements |

### Page Dimensions

```typescript
// US Letter at 96 DPI (standard screen resolution)
const PAGE = {
  WIDTH_PX: 816,           // 8.5 inches
  HEIGHT_PX: 1056,         // 11 inches
  MARGIN_PX: 96,           // 1 inch
  CONTENT_WIDTH_PX: 624,   // 6.5 inches
  CONTENT_HEIGHT_PX: 864,  // 9 inches
  GAP_PX: 40,              // Visual gap between pages
}
```

---

## Trade-offs and Limitations

### Current Limitations

1. **No Forced Page Breaks**: Cannot insert manual page breaks (content splits at calculated positions)
2. **No Widow/Orphan Control**: Text splits at exact pixel positions, not at optimal reading points
3. **Block-Level Splitting Only**: Content breaks between blocks, not mid-paragraph
4. **Tables Split Between Rows**: Large tables may break at row boundaries

### Why These Trade-offs Are Acceptable

- The core requirement (visual pagination matching print) is fully satisfied
- These limitations are common in similar editors (Google Docs had similar constraints initially)
- Each limitation has a clear path to improvement
- For legal documents (cover letters, petitions), these edge cases are rare

### What I Learned

1. **Don't fight the DOM**: Margin injection on content elements creates cascading measurement errors
2. **Floats are powerful**: CSS floats with `clear: both` create reliable vertical positioning
3. **Decorations are for visuals**: ProseMirror decorations should enhance display, not modify content
4. **CSS counters rock**: Automatic page numbering without JavaScript state management

---

## What I Would Improve With More Time

### High Priority
1. **Header/Footer Support**: Add repeating headers/footers on each page with customizable content
2. **Forced Page Breaks**: Allow users to insert manual `<hr class="page-break">` elements
3. **Widow/Orphan Control**: Analyze text nodes and adjust breaks to prevent single lines

### Medium Priority
4. **PDF Export**: Direct PDF generation using the browser's print API or a library like jsPDF
5. **Table Page Break Handling**: Smart splitting with header row repetition
6. **Images**: Ensure images don't split across page boundaries

### Nice to Have
7. **Collaborative Editing**: Integrate with Yjs for real-time collaboration
8. **Template System**: Predefined templates for common USCIS document types
9. **Auto-save**: Persist content to localStorage or backend

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Main page
│   ├── layout.tsx            # Root layout
│   └── globals.css           # Global + pagination + print styles
├── components/
│   ├── PaginatedEditor.tsx   # Main editor component
│   └── Toolbar.tsx           # Formatting toolbar
├── extensions/
│   └── Pagination.ts         # Custom Tiptap extension (core logic)
└── lib/
    └── constants.ts          # Page dimensions
```

### Key Files

- **`src/extensions/Pagination.ts`**: The core pagination logic
  - `calculatePageCount()`: Determines how many pages are needed
  - `createPageBreak()`: Creates individual page break elements
  - `createPaginationDecorations()`: Returns ProseMirror decorations
  - Two plugins: main pagination + line break handler

- **`src/components/PaginatedEditor.tsx`**: React component wrapping the editor
  - Configures Tiptap with the Pagination extension
  - Syncs page count to toolbar display

---

## Testing Checklist

- [x] Type content and verify pages appear dynamically
- [x] Test all formatting options (bold, italic, headings, lists)
- [x] Paste large content and verify pagination updates
- [x] Edit mid-document and verify reflow
- [x] Print to PDF and compare with editor view
- [x] Test on different screen sizes
- [x] Verify page numbers increment correctly
- [x] Delete content and verify pages reduce

---

## How AI Was Used

As per the assignment guidelines, I used AI tools throughout development:

1. **Initial Research**: Asked Claude to analyze different pagination approaches and their trade-offs
2. **Code Review**: Had AI review my implementation and identify bugs (found the `contentHeight : contentHeight` ternary bug!)
3. **Debugging**: When page breaks weren't showing, AI helped identify that `position: absolute` on the container broke the float layout
4. **Documentation**: AI helped structure this README and articulate the technical decisions

**Key Learning**: AI is excellent for identifying patterns and bugs, but understanding WHY something works requires reading the actual code and documentation.

---

## References

- [Tiptap Documentation](https://tiptap.dev/docs)
- [ProseMirror Guide](https://prosemirror.net/docs/guide/)
- [ProseMirror Decorations](https://prosemirror.net/docs/ref/#view.Decorations)
- [tiptap-pagination-plus](https://github.com/RomikMakavworked/tiptap-pagination-plus) - Studied their approach
- [CSS Floats](https://developer.mozilla.org/en-US/docs/Web/CSS/float)
- [CSS Counters](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_counter_styles/Using_CSS_counters)

---

## Author

Built by [Your Name] for OpenSphere Full-Stack Intern Assignment

## License

MIT
