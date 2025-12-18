# Design Guidelines: RScripts Arabic Platform

## Design Approach
**System-Based with Gaming Aesthetic**: Following Material Design principles adapted for gaming/tech community with dark theme foundation, enhanced with vibrant accent colors and modern gaming UI patterns.

## Core Design Elements

### Typography
**Arabic Fonts**:
- Primary: 'Cairo' or 'Tajawal' from Google Fonts (modern, highly readable Arabic)
- Headings: Cairo Bold (700), sizes: text-3xl (hero), text-2xl (sections), text-xl (cards)
- Body: Cairo Regular (400), text-base for content, text-sm for metadata
- Code blocks: 'Fira Code' or monospace for script display

**Hierarchy**:
- Hero title: text-4xl md:text-5xl font-bold
- Section headers: text-2xl md:text-3xl font-semibold
- Card titles: text-lg font-semibold
- Metadata/stats: text-sm font-normal
- Maintain 1.5-2x line-height for Arabic readability

### Layout System (RTL-Optimized)
**Spacing Units**: Use Tailwind units 2, 4, 6, 8, 12, 16, 20
- Component padding: p-4 to p-6
- Section spacing: py-12 to py-20
- Card gaps: gap-4 to gap-6
- Container max-width: max-w-7xl

**Grid System**:
- Script cards: grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4
- Features section: grid-cols-1 md:grid-cols-3
- Stats bar: flex flex-row-reverse (RTL)

### Component Library

**Navigation Bar** (RTL):
- Fixed top, dark background with subtle border
- Logo positioned right (flex-row-reverse)
- Navigation links: flex gap-6, right-aligned
- Search bar: central/left position
- User menu: far left
- Include: الرئيسية، الأكثر رواجاً، المتابعات, رفع سكريبت

**Hero Section**:
- Full-width banner with gradient overlay
- Height: min-h-[400px] md:min-h-[500px]
- Central search with large text input
- Stats display below: المستخدمين المسجلين، الزوار، السكريبتات
- Background: Gaming-themed pattern or abstract tech imagery

**Script Cards**:
- Aspect ratio 16:9 thumbnail at top
- Rounded corners: rounded-xl
- Card padding: p-4
- Hover effect: transform scale-105, shadow-xl
- Badge container at top-right of image: "جديد", "Bumped", percentage ratings
- Bottom section: Game icon + name, script title, author with avatar
- Footer: views count, likes, timestamp (RTL formatted)
- Status indicators: Key System, Mobile Friendly, Verified (icon badges)

**Badges & Indicators**:
- Small rounded pills: px-2 py-1 text-xs rounded-full
- Color coding: 
  - New/جديد: Vibrant accent (blue/purple)
  - Bumped: Warning color (orange/amber)
  - Verified: Success color (green)
  - Ratings: Percentage bar with gradient
  - Mobile/Key indicators: Icon-only badges

**Search & Filters**:
- Large search input: h-12 with rounded-lg, icon on right (RTL)
- Filter chips below: horizontal scroll on mobile
- Active filter: colored background, inactive: outline
- Quick filters: "بدون مفتاح", "متوافق مع الموبايل", "موثّق"

**Upload Interface**:
- Multi-step form with progress indicator
- Large file drop zone with drag-and-drop
- Preview thumbnails for images
- Rich text editor for descriptions
- Game selector with autocomplete

**Script Detail Page**:
- Two-column layout on desktop: 70% content, 30% sidebar
- Code viewer with syntax highlighting (dark theme)
- Tabs: الكود، الوصف، التعليقات، الإحصائيات
- Author card in sidebar with follow button
- Related scripts carousel at bottom

**Footer**:
- Multi-column layout: روابط, عن الموقع, التواصل, الشروط
- Newsletter signup with inline form
- Social media icons (right-aligned for RTL)
- Copyright and language selector

### Images
**Hero Background**: Abstract gaming/tech imagery with code patterns, neon accents, or circuit board aesthetic. Overlay with dark gradient (opacity-70) to ensure text readability.

**Script Thumbnails**: Placeholder images showing game logos/screenshots. Use fallback image for missing thumbnails (rscripts branding).

**User Avatars**: Circular avatars throughout (rounded-full), size variants: w-8 (small), w-10 (medium), w-12 (large).

### RTL-Specific Considerations
- All flex containers: flex-row-reverse
- Text alignment: text-right as default
- Margins/padding: Use logical properties (ms- instead of ml-, me- instead of mr-)
- Icons: Mirror directional icons (arrows, carets)
- Card layouts: Maintain visual hierarchy right-to-left
- Breadcrumbs: Separator arrows point left (←)

### Dark Theme Gaming Aesthetic
**Base Colors** (to be specified later):
- Dark backgrounds with subtle gradients
- Vibrant accent colors for CTAs and highlights
- Muted colors for secondary elements
- High contrast for readability
- Glow effects on interactive elements (subtle box-shadow with colored opacity)

### Interactive Elements
- Button states: Scale on hover (scale-105), active state (scale-95)
- Card hover: Lift effect with shadow
- Smooth transitions: transition-all duration-200
- Loading states: Skeleton screens with shimmer effect
- Pagination: Large clickable areas, current page highlighted

### Accessibility
- High contrast text ratios for dark theme
- Focus indicators on all interactive elements (ring-2 ring-offset-2)
- ARIA labels in Arabic for screen readers
- Keyboard navigation support
- Touch-friendly targets (min 44px)

### Responsive Breakpoints
- Mobile: < 768px (single column, stacked nav)
- Tablet: 768px - 1024px (2-column grid)
- Desktop: > 1024px (3-4 column grid, full features)
- Wide: > 1536px (max-width container, 4+ columns)