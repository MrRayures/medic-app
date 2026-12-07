---
name: visual-qa
description: |
    Visual QA: compare Chrome integration (localhost) with Figma design.
    Uses Chrome DevTools MCP + Figma MCP for quantitative audit on 8 criteria.
argument-hint: '[local-url] [figma-url-or-nodeId]'
allowed-tools:
    - Read
    - Glob
    - Grep
    - Bash
    - mcp__chrome-devtools__navigate_page
    - mcp__chrome-devtools__resize_page
    - mcp__chrome-devtools__take_snapshot
    - mcp__chrome-devtools__take_screenshot
    - mcp__chrome-devtools__evaluate_script
    - mcp__chrome-devtools__hover
    - mcp__chrome-devtools__click
    - mcp__chrome-devtools__press_key
    - mcp__plugin_figma_figma__get_design_context
    - mcp__plugin_figma_figma__get_screenshot
    - mcp__plugin_figma_figma__get_variable_defs
    - mcp__plugin_figma_figma__get_metadata
---

# /visual-qa [local-url] [figma-url]

Automated visual QA: compare frontend integration (Chrome localhost) with Figma design via MCP.

> MCP prerequisites: Chrome DevTools + Figma. Check \`.mcp.json\`.

## Workflow

### Phase 1: Chrome Capture (Integration)

1. Navigate to local URL
2. Resize to desktop (1440x900) then mobile (375x812)
3. Take a11y snapshot + screenshot at each breakpoint
4. Extract computed styles via evaluate_script (margin, padding, gap, font, color, border, shadow, dimensions)

### Phase 2: Figma Capture (Design)

1. Extract fileKey and nodeId from Figma URL
2. get_design_context for reference code + screenshot
3. get_variable_defs for design tokens
4. get_screenshot for visual reference

### Phase 3: Comparison (8 weighted criteria)

| Criterion                                           | Weight | Tolerance |
| --------------------------------------------------- | ------ | --------- |
| Spacing (margin, padding, gap)                      | 25%    | ±2px      |
| Typography (font-family, size, weight, line-height) | 20%    | ±1px      |
| Colors (text, background, border)                   | 20%    | Exact     |
| Dimensions (width, height, aspect-ratio)            | 15%    | ±4px      |
| Borders (radius, width, style, color)               | 10%    | ±2px      |
| Shadows (box-shadow x/y, blur, spread)              | 5%     | ±2px      |
| Icons (size, color, alignment)                      | 3%     | ±2px      |
| Images (dimensions, object-fit, position)           | 2%     | ±4px      |

### Phase 4: Interactive States

Test: default, hover, focus, active, disabled

### Phase 5: Responsive (6 breakpoints)

320px, 375px, 425px, 768px, 1024px, 1440px

## Scoring

| Score  | Status                         |
| ------ | ------------------------------ |
| 95-100 | PASS — pixel-perfect           |
| 85-94  | MINOR_ISSUES — acceptable gaps |
| 70-84  | MAJOR_ISSUES — needs fixing    |
| < 70   | FAIL — redo required           |

## Output

\`\`\`json
{
"component": "name",
"conformityScore": 92,
"status": "MINOR_ISSUES",
"comparison": {
"desktop": { "score": 95, "issues": [] },
"mobile": { "score": 88, "issues": [{ "category": "spacing", "element": ".selector", "expected": "16px", "actual": "12px" }] }
},
"recommendations": ["Adjust mobile padding from 12px to 16px"]
}
\`\`\`
