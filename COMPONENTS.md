# Restaurant App - UI Components Documentation

## Overview

Complete component library built following the Restaurant App Design System (Orange-White-Black minimalist theme). All components are fully reusable, TypeScript-safe, and accessible.

**Demo Page:** http://localhost:3000/showcase

---

## Installed Components (12 Total)

### 1. **Button** (`components/Button.tsx`)

4 variants with 3 sizes each.

**Variants:**
- `primary` - Main CTA (Orange background)
- `outline` - Secondary action (Orange border)
- `ghost` - Tertiary action (Gray border)
- `danger` - Destructive action (Red background)

**Sizes:** `sm` | `md` | `lg`

**Props:**
```tsx
<Button 
  variant="primary"        // primary | outline | ghost | danger
  size="md"               // sm | md | lg
  fullWidth={false}
  isLoading={false}
  disabled={false}
  onClick={() => {}}
>
  Click Me
</Button>
```

**Features:**
- Smooth 180ms transitions
- Focus ring support (Accessibility)
- Loading spinner built-in
- Disabled state handling

---

### 2. **Badge** (`components/Badge.tsx`)

Status indicators with 6 semantic colors.

**Status Types:**
- `pending` → Orange background
- `confirmed` → Blue background
- `preparing` → Yellow background
- `ready` → Green background
- `completed` → Gray background
- `cancelled` → Red background

**Usage:**
```tsx
<Badge status="ready">Siap Disajikan</Badge>
```

---

### 3. **Card** (`components/Card.tsx`)

Container component with optional sub-components.

**Sub-components:**
- `Card` - Main container
- `CardHeader` - Header with bottom border
- `CardBody` - Content area
- `CardFooter` - Footer with top border & flex layout

**Props:**
```tsx
<Card hoverable={true} noPadding={false}>
  <CardHeader>
    <h2>Title</h2>
  </CardHeader>
  <CardBody>
    Content here
  </CardBody>
  <CardFooter>
    Actions here
  </CardFooter>
</Card>
```

---

### 4. **Form Components** (`components/Input.tsx`)

**Sub-components:**
- `Input` - Text input with label, error, hint
- `Textarea` - Multi-line input
- `Select` - Dropdown select
- `FormGroup` - Wrapper for grouping form fields

**Usage:**
```tsx
<FormGroup gap="md">
  <Input 
    label="Email"
    type="email"
    error="Invalid email"
    hint="Enter a valid email"
    fullWidth
  />
  
  <Textarea 
    label="Notes"
    placeholder="Add notes..."
  />
  
  <Select
    label="Category"
    options={[
      { value: 'food', label: 'Food' },
      { value: 'drink', label: 'Drink' }
    ]}
  />
</FormGroup>
```

**Features:**
- Validation error display
- Optional hints
- Focus states with orange rings
- Disabled state support

---

### 5. **Modal** (`components/Modal.tsx`)

Dialog component with backdrop.

**Props:**
```tsx
const [open, setOpen] = useState(false)

<Modal 
  isOpen={open} 
  onClose={() => setOpen(false)} 
  title="Confirm Action"
  size="md"  // sm | md | lg
>
  <p>Are you sure?</p>
</Modal>
```

**Features:**
- Backdrop click to close
- Auto body overflow handling
- Customizable sizes

---

### 6. **Layout Components** (`components/Layout.tsx`)

**Sub-components:**
- `Navbar` - Top navigation bar (Gray-900 background)
- `Sidebar` - Collapsible left sidebar (Gray-900 background)
- `Layout` - Wrapper combining navbar + sidebar + content

**Usage:**
```tsx
<Layout
  navbar={<Navbar title="Resto App" />}
  sidebar={<Sidebar items={menuItems} activeId="dashboard" />}
>
  Main content here
</Layout>
```

**Sidebar Features:**
- Collapsible toggle
- Active state highlighting (Orange)
- Icon + label support

---

### 7. **Utility Components** (`components/Utility.tsx`)

#### Alert
Display messages with 4 types: `success` | `error` | `warning` | `info`

```tsx
<Alert 
  type="success" 
  title="Success"
  message="Order placed successfully"
  dismissible
  onClose={() => {}}
/>
```

#### Avatar
Display user avatars with initials.

```tsx
<Avatar name="John Doe" size="md" />  // md | sm | lg
```

#### Spinner
Loading indicator.

```tsx
<Spinner size="md" color="orange" />  // sm | md | lg, orange | gray | white
```

---

### 8. **Table** (`components/Table.tsx`)

Generic data table with custom columns.

**Usage:**
```tsx
<Table
  columns={[
    { header: 'Name', accessor: 'name', width: '40%' },
    { header: 'Price', accessor: 'price', align: 'right' },
    {
      header: 'Status',
      accessor: (row) => <Badge status={row.status}>{row.status}</Badge>
    }
  ]}
  data={data}
  keyExtractor={(item) => item.id}
  onRowClick={(row) => console.log(row)}
/>
```

**Features:**
- Custom column renderers
- Row click handler
- Loading state
- Empty state message
- Text alignment (left | center | right)

---

## Design System Integration

### Color Tokens

All components use the design system colors configured in `tailwind.config.ts`:

| Token | Color | Usage |
|---|---|---|
| `orange-500` | #F97316 | Primary buttons, active states, links |
| `gray-900` | #111827 | Navbar, sidebar, headings |
| `gray-50` | #F9FAFB | Page background |
| `gray-700` | #374151 | Body text |
| `green-700` | #15803D | Success, ready badges |
| `red-700` | #B91C1C | Error, danger, cancelled |

### Spacing Scale

```
xs: 4px   | Form gaps
sm: 8px   | Small element spacing
md: 12px  | Standard spacing
lg: 16px  | Card padding
xl: 24px  | Section spacing
2xl: 32px | Large gaps
3xl: 48px | Hero/page margins
```

### Typography

- **H1**: 28px, 600 weight (Headings)
- **H2**: 22px, 600 weight (Section titles)
- **Body**: 15px, 400 weight (Main content)
- **Small**: 13px, 400 weight (Labels, metadata)
- **Caption**: 11px, 600 weight (Uppercase labels)

### Transitions

All interactive elements use `transition-all duration-180` for smooth 180ms animations.

---

## Import Pattern

```tsx
// Individual imports
import { Button, Badge, Card } from '@/components'

// Or specific imports
import { Button, type ButtonProps } from '@/components'
```

---

## Accessibility

- ✅ Focus rings on all interactive elements
- ✅ Semantic HTML structure
- ✅ ARIA labels where needed
- ✅ Keyboard navigation support
- ✅ Color contrast compliance (WCAG AA)

---

## Next Steps

The UI component library is production-ready. Next phase:

1. **Login Page** - Implement authentication page using components
2. **Customer Dashboard** - Menu browsing + ordering interface
3. **Kasir Dashboard** - Order management + payment interface
4. **Dapur Dashboard** - Kitchen order display + status updates
5. **API Routes** - Backend endpoints for business logic

---

## File Structure

```
components/
  ├── Button.tsx           # Button with 4 variants
  ├── Badge.tsx            # Status badges (6 types)
  ├── Card.tsx             # Card with header/body/footer
  ├── Input.tsx            # Forms (Input, Textarea, Select, FormGroup)
  ├── Modal.tsx            # Dialog component
  ├── Layout.tsx           # Navbar, Sidebar, Layout
  ├── Utility.tsx          # Alert, Avatar, Spinner
  ├── Table.tsx            # Data table
  └── index.ts             # Barrel export
```

---

**Last Updated:** April 28, 2026  
**Status:** ✅ Complete & Tested
