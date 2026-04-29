# Subnetting Calculator - Specification

## 1. Project Overview

- **Project Name**: Subnetting Calculator
- **Project Type**: Single-page web application (SPA)
- **Core Functionality**: IPv4 subnetting calculator that computes network addresses, broadcast addresses, usable IP ranges, and subnet information based on CIDR notation
- **Target Users**: Network administrators, IT professionals, students learning networking

## 2. Visual & Rendering Specification

### Layout Structure
- **Header**: Application title "Subnetting Calculator" with minimal branding
- **Input Section**: IP address input field + CIDR prefix selector (/0 to /32)
- **Calculate Button**: Prominent call-to-action button
- **Results Section**: Display area for calculation results in tabular format
- **Footer**: Minimal footer with attribution

### Responsive Breakpoints
- **Mobile**: < 768px (single column, full-width inputs)
- **Desktop**: >= 768px (centered container, max-width 800px)

### Color Palette (Monochrome)
- **Background**: #FFFFFF (white)
- **Primary Text**: #1A1A1A (near black)
- **Secondary Text**: #666666 (dark gray)
- **Border/Dividers**: #E0E0E0 (light gray)
- **Input Background**: #F5F5F5 (very light gray)
- **Button Background**: #1A1A1A (black)
- **Button Text**: #FFFFFF (white)
- **Hover States**: #333333 (dark gray)
- **Error State**: #DC3545 (red - only for errors)
- **Success State**: #28A745 (green - only for success copy feedback)

### Typography
- **Font Family**: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
- **Title**: 24px, font-weight 600
- **Section Headers**: 16px, font-weight 600
- **Body Text**: 14px, font-weight 400
- **Table Headers**: 12px, font-weight 600, uppercase, letter-spacing 0.5px
- **Table Data**: 13px, font-weight 400

### Visual Style
- **Border Radius**: 4px (minimal, not overly rounded)
- **Box Shadow**: None (flat design)
- **Border Style**: 1px solid borders, no shadows
- **Spacing**: 8px base unit, 16px section gaps

## 3. Functionality Specification

### Core Features

#### A. CIDR Subnet Calculation
- Input: IPv4 address (dotted decimal notation)
- Input: CIDR prefix (0-32 dropdown or slider)
- Output:
  - IP Address (given)
  - Subnet Mask (dotted decimal)
  - Network Address
  - Broadcast Address
  - First Usable IP
  - Last Usable IP
  - Total Hosts (2^(32-prefix) - 2)
  - Usable Hosts (total - 2, or 1 for /31, 2 for /32)
  - Wildcard Mask

#### B. VLSM (Variable Length Subnet Mask) Calculator
- Input: Base network (IP + CIDR)
- Input: Number of subnets required
- Output: Table with multiple subnets showing:
  - Subnet number
  - Network Address
  - Subnet Mask
  - First Usable IP
  - Last Usable IP
  - Broadcast Address
  - Usable Hosts count

#### C. Real-time IP Validation
- Validate IP octets (0-255 each)
- Validate CIDR prefix (0-32)
- Show inline error messages
- Disable calculate button until valid input

### User Interactions
1. User enters IPv4 address in input field
2. User selects CIDR prefix from dropdown
3. User clicks "Calculate" button
4. Results display in organized table
5. User can click "Copy" to copy results to clipboard
6. Clear/Reset button to start over

### Data Handling
- All calculations performed client-side (JavaScript)
- No server communication
- No data persistence (stateless)

### Edge Cases
- /32: Single host, no usable IPs (0 usable)
- /31: Point-to-point link, 2 usable IPs
- /0: Entire IPv4 space, single network
- Invalid IP formats: Show validation error
- Leading zeros in octets: Handle correctly (e.g., 192.168.001.001)

## 4. UI Components

### Input Components
- **IP Address Input**: Text input with placeholder "192.168.1.0"
- **CIDR Selector**: Dropdown or number input (range 0-32)
- **Calculate Button**: Primary action, black background, white text
- **Clear Button**: Secondary action, outlined style

### Results Components
- **Summary Card**: Shows main calculation results
- **Subnet Table**: Responsive table with alternating row colors
- **Copy Button**: Icon button with tooltip

### Feedback Components
- **Validation Messages**: Red text below inputs
- **Success Toast**: Brief "Copied to clipboard" message
- **Loading State**: None required (calculations are instant)

## 5. Technical Implementation

### File Structure
- Single HTML file with embedded CSS and JavaScript
- No external dependencies (vanilla JavaScript)
- Google Fonts loaded via CDN (Inter font)

### JavaScript Architecture
- Pure functions for subnet calculations
- Event delegation for button clicks
- Template literals for HTML generation
- Input masking/validation utilities

### Browser Compatibility
- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## 6. Acceptance Criteria

### Functional Criteria
- [ ] IPv4 address input accepts valid dotted decimal notation
- [ ] CIDR prefix selectable from /0 to /32
- [ ] Calculate button computes all subnet values correctly
- [ ] Results display in clean, readable table format
- [ ] Copy-to-clipboard works for all result fields
- [ ] Invalid inputs show appropriate error messages
- [ ] /32 returns 0 usable hosts
- [ ] /31 returns 2 usable hosts
- [ ] /0 returns 4294967294 usable hosts

### Visual Criteria
- [ ] Monochrome color scheme (black, white, grays only)
- [ ] Minimal border-radius (4px max)
- [ ] Flat design without shadows
- [ ] Responsive layout works on mobile and desktop
- [ ] Clean, readable typography

### Performance Criteria
- [ ] Page loads instantly (< 1 second)
- [ ] Calculations complete instantly (< 100ms)
- [ ] No page reloads during operation
- [ ] Smooth user interactions
