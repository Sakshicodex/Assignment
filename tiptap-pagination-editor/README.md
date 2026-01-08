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

### Research Summary

Before implementation, I evaluated **8 different approaches** for pagination in rich text editors:

| Approach | Verdict |
|----------|---------|
| Tiptap Pages (Official) | Paid solution - not suitable for assignment |
| tiptap-pagination-plus | Good but just installing a package |
| tiptap-extension-pagination | Same - doesn't show deep understanding |
| prosemirror-pagination | Outdated (5 years), has known bugs |
| Badon Writer approach | **Best - visual overlay technique** |
| Manual Page Breaks | No automatic pagination |
| CSS Paged Media | Print-only, not for editor view |

### Chosen Approach: Single Editor with Visual Page Styling

**Key Insight**: Instead of splitting the document into separate page nodes (schema-based pagination), I use ONE continuous editor with visual styling to create the appearance of distinct pages.

```
┌─────────────────────────────────────────┐
│  Gray Background Container              │
│  ┌───────────────────────────────────┐  │
│  │  WHITE PAGE (shadow, border)      │  │
│  │  ┌─────────────────────────────┐  │  │
│  │  │  Single Tiptap Editor       │  │  │
│  │  │  (content flows naturally)  │  │  │
│  │  │                             │  │  │
│  │  │  ─── Page Break (864px) ─── │  │  │
│  │  │                             │  │  │
│  │  │  ...more content...         │  │  │
│  │  └─────────────────────────────┘  │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

### How It Works

1. **Content Height Measurement**
   ```typescript
   const contentHeight = editor.view.dom.scrollHeight
   ```

2. **Page Count Calculation**
   ```typescript
   const pages = Math.ceil(contentHeight / PAGE_CONTENT_HEIGHT)
   // PAGE_CONTENT_HEIGHT = 864px (9 inches at 96 DPI)
   ```

3. **Break Position Calculation**
   ```typescript
   const breaks = []
   for (let i = 1; i < pages; i++) {
     breaks.push(i * PAGE_CONTENT_HEIGHT)
   }
   ```

4. **Visual Rendering**
   - Page break indicators are rendered as absolutely positioned elements
   - Gray gaps with page number labels create the visual separation
   - CSS creates the white page appearance on gray background

### Why This Approach?

| Aspect | Visual Styling (Our Choice) | Schema-Based (Alternative) |
|--------|----------------------------|---------------------------|
| Performance | O(1) - just measure height | O(n) - normalize on every edit |
| Selection | Native, works across pages | Complex, can break |
| Cursor | Just works | Needs special handling |
| Implementation | Simpler | Complex node manipulation |
| Large docs | Scales well | Performance degrades |

### Page Dimensions

```typescript
// US Letter at 96 DPI (standard screen resolution)
const PAGE = {
  WIDTH_PX: 816,           // 8.5 inches
  HEIGHT_PX: 1056,         // 11 inches
  MARGIN_PX: 96,           // 1 inch
  CONTENT_WIDTH_PX: 624,   // 6.5 inches
  CONTENT_HEIGHT_PX: 864,  // 9 inches
}
```

---

## Trade-offs and Limitations

### Current Limitations

1. **No Forced Page Breaks**: Cannot insert manual page breaks (content splits wherever it falls)
2. **No Widow/Orphan Control**: Text splits at exact pixel positions, not at optimal reading points
3. **Tables May Break Awkwardly**: Complex table content may split in unexpected ways
4. **Cursor Between Pages**: The cursor can appear in the visual gap area (doesn't affect editing)

### Why These Trade-offs Are Acceptable

- The core requirement (visual pagination matching print) is fully satisfied
- These limitations are common in similar editors (including Google Docs at early stages)
- Each limitation has a clear path to improvement

---

## What I Would Improve With More Time

### High Priority
1. **Header/Footer Support**: Add repeating headers/footers on each page
2. **Forced Page Breaks**: Allow users to insert manual page breaks
3. **Widow/Orphan Control**: Prevent single lines at page boundaries

### Medium Priority
4. **PDF Export**: Direct PDF generation with proper pagination
5. **Table Page Break Handling**: Smart splitting of tables across pages
6. **Font Size/Family Selection**: Dropdown selectors in toolbar

### Nice to Have
7. **Keyboard Shortcuts Panel**: Help overlay showing all shortcuts
8. **Word Count**: Live character/word count
9. **Auto-save**: Persist content to localStorage

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Main page
│   ├── layout.tsx            # Root layout
│   └── globals.css           # Global + print styles
├── components/
│   ├── PaginatedEditor.tsx   # Main component
│   ├── Toolbar.tsx           # Formatting toolbar
│   └── PageBreakIndicator.tsx
├── hooks/
│   └── usePagination.ts      # Pagination logic
└── lib/
    └── constants.ts          # Page dimensions
```

---

## Testing Checklist

- [x] Type content and verify pages appear dynamically
- [x] Test all formatting options (bold, italic, headings, lists)
- [x] Paste large content and verify pagination updates
- [x] Edit mid-document and verify reflow
- [x] Print to PDF and compare with editor view
- [x] Test on different screen sizes

---

## References

- [Tiptap Documentation](https://tiptap.dev/docs)
- [ProseMirror Guide](https://prosemirror.net/docs/guide/)
- [Badon Writer](https://www.badon.app/) - Studied their pagination approach
- [CSS Paged Media](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_paged_media)

---

## Author

Built by Sakshi Mittal for OpenSphere Full-Stack Intern Assignment

## License

MIT
