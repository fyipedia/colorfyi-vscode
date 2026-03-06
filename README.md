# ColorFYI for VS Code

[![VS Marketplace](https://img.shields.io/visual-studio-marketplace/v/fyipedia.colorfyi-vscode)](https://marketplace.visualstudio.com/items?itemName=fyipedia.colorfyi-vscode)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

Inline color previews, WCAG contrast checks, 7 color space conversions, Tailwind shade palettes, and color blindness simulation -- powered by [ColorFYI](https://colorfyi.com/). See color information without leaving your editor.

> **Try the interactive tools online at [colorfyi.com](https://colorfyi.com/)** -- [color converter](https://colorfyi.com/tools/converter/), [contrast checker](https://colorfyi.com/tools/contrast-checker/), [palette generator](https://colorfyi.com/tools/palette-generator/), [shade generator](https://colorfyi.com/tools/shade-generator/), [color blindness simulator](https://colorfyi.com/tools/color-blindness-simulator/), and [gradient generator](https://colorfyi.com/tools/gradient-generator/).

## Table of Contents

- [Features](#features)
  - [Inline Color Swatches](#inline-color-swatches)
  - [Rich Hover Info](#rich-hover-info)
  - [Commands](#commands)
- [Supported Languages](#supported-languages)
- [Settings](#settings)
- [Learn More About Color](#learn-more-about-color)
- [Ecosystem](#ecosystem)
- [Links](#links)
- [License](#license)

## Features

### Inline Color Swatches

Color swatches appear next to hex color codes in your code. Supports `#RGB`, `#RRGGBB`, and common patterns like `color: FF6B35`.

### Rich Hover Info

Hover over any hex color to see:

- **7 color space values** -- RGB, HSL, HSV, CMYK, CIE Lab, OKLCH, with copy-ready CSS values
- **WCAG contrast ratio** -- Against both white and black backgrounds, with AA/AAA pass/fail
- **Quick actions** -- Jump to palette generation, harmony exploration, and color blindness simulation commands

### Commands

Open the Command Palette (`Cmd+Shift+P` / `Ctrl+Shift+P`) and type "ColorFYI":

| Command | Description |
|---------|-------------|
| **ColorFYI: Color Info** | Full color details in a webview panel with all 7 color spaces, warmth classification, and text color recommendation |
| **ColorFYI: Contrast Check** | WCAG 2.1 contrast ratio between two colors with AA/AAA compliance for normal text (4.5:1), large text (3:1), and enhanced (7:1) |
| **ColorFYI: Generate Tailwind Palette** | Tailwind-style shade palette (50-950) with CSS custom properties and Tailwind config ready to paste |
| **ColorFYI: Color Harmonies** | Five harmony types: complementary, analogous, triadic, split-complementary, tetradic -- based on color wheel theory |
| **ColorFYI: Simulate Color Blindness** | Preview how colors appear under protanopia (red-blind), deuteranopia (green-blind), tritanopia (blue-blind), and achromatopsia |
| **ColorFYI: Pick Color from Cursor** | Get the color at cursor position and insert in any format (hex, rgb, hsl, oklch) |

## Supported Languages

CSS, SCSS, Less, HTML, JavaScript, TypeScript, React (JSX/TSX), Vue, Svelte, Python, JSON, YAML, TOML, Markdown, PHP, Ruby, Rust, Go, Java, Kotlin, Swift, Dart, C, C++, C#, and more. Configurable via settings.

## Settings

| Setting | Default | Description |
|---------|---------|-------------|
| `colorfyi.enableDecorations` | `true` | Show inline color swatches next to hex codes |
| `colorfyi.enableHover` | `true` | Show color info panel on hover |
| `colorfyi.languages` | 26 languages | Languages to activate color features in |

## Learn More About Color

- **Tools**: [Color Converter](https://colorfyi.com/tools/converter/) · [Contrast Checker](https://colorfyi.com/tools/contrast-checker/) · [Palette Generator](https://colorfyi.com/tools/palette-generator/) · [Shade Generator](https://colorfyi.com/tools/shade-generator/) · [Blindness Simulator](https://colorfyi.com/tools/color-blindness-simulator/) · [Gradient Generator](https://colorfyi.com/tools/gradient-generator/)
- **Color Systems**: [CSS Named Colors](https://colorfyi.com/color/named/?source=css) · [Pantone Colors](https://colorfyi.com/collections/pantone/) · [Tailwind Colors](https://colorfyi.com/collections/tailwind-css/) · [RAL Colors](https://colorfyi.com/collections/ral-classic/)
- **Brand Colors**: [544 Brand Palettes](https://colorfyi.com/brands/) · [Google](https://colorfyi.com/brands/google/) · [Apple](https://colorfyi.com/brands/apple/) · [Meta](https://colorfyi.com/brands/meta/)
- **Guides**: [Color Theory Glossary](https://colorfyi.com/glossary/) · [Blog](https://colorfyi.com/blog/)
- **API**: [REST API Docs](https://colorfyi.com/developers/) · [OpenAPI Spec](https://colorfyi.com/api/openapi.json)

## Ecosystem

ColorFYI is available across multiple platforms:

| Platform | Install | Link |
|----------|---------|------|
| **PyPI** | `pip install colorfyi` | [PyPI](https://pypi.org/project/colorfyi/) |
| **npm** | `npm install @fyipedia/colorfyi` | [npm](https://www.npmjs.com/package/@fyipedia/colorfyi) |
| **Homebrew** | `brew tap fyipedia/tap && brew install fyipedia` | [Tap](https://github.com/fyipedia/homebrew-tap) |
| **MCP** | `pip install "colorfyi[mcp]"` | [MCP Server](https://pypi.org/project/colorfyi/#mcp-server-claude-cursor-windsurf) |
| **VS Code** | `ext install fyipedia.colorfyi-vscode` | [Marketplace](https://marketplace.visualstudio.com/items?itemName=fyipedia.colorfyi-vscode) |

Part of the [FYIPedia](https://fyipedia.com) open-source developer tools ecosystem -- 20 Python packages, 10 npm packages, and 17 reference websites for developers.

| Package | PyPI | npm | Description |
|---------|------|-----|-------------|
| **colorfyi** | [PyPI](https://pypi.org/project/colorfyi/) | [npm](https://www.npmjs.com/package/@fyipedia/colorfyi) | **Color conversion, WCAG contrast, harmonies -- [colorfyi.com](https://colorfyi.com/)** |
| emojifyi | [PyPI](https://pypi.org/project/emojifyi/) | [npm](https://www.npmjs.com/package/emojifyi) | Emoji encoding & metadata -- [emojifyi.com](https://emojifyi.com/) |
| symbolfyi | [PyPI](https://pypi.org/project/symbolfyi/) | [npm](https://www.npmjs.com/package/symbolfyi) | Symbol encoding in 11 formats -- [symbolfyi.com](https://symbolfyi.com/) |
| unicodefyi | [PyPI](https://pypi.org/project/unicodefyi/) | [npm](https://www.npmjs.com/package/unicodefyi) | Unicode lookup with 17 encodings -- [unicodefyi.com](https://unicodefyi.com/) |
| fontfyi | [PyPI](https://pypi.org/project/fontfyi/) | [npm](https://www.npmjs.com/package/fontfyi) | Google Fonts metadata & CSS -- [fontfyi.com](https://fontfyi.com/) |
| distancefyi | [PyPI](https://pypi.org/project/distancefyi/) | [npm](https://www.npmjs.com/package/distancefyi) | Haversine distance & travel times -- [distancefyi.com](https://distancefyi.com/) |
| timefyi | [PyPI](https://pypi.org/project/timefyi/) | [npm](https://www.npmjs.com/package/timefyi) | Timezone ops & business hours -- [timefyi.com](https://timefyi.com/) |
| namefyi | [PyPI](https://pypi.org/project/namefyi/) | [npm](https://www.npmjs.com/package/namefyi) | Korean romanization & Five Elements -- [namefyi.com](https://namefyi.com/) |
| unitfyi | [PyPI](https://pypi.org/project/unitfyi/) | [npm](https://www.npmjs.com/package/unitfyi) | Unit conversion, 220 units -- [unitfyi.com](https://unitfyi.com/) |
| holidayfyi | [PyPI](https://pypi.org/project/holidayfyi/) | [npm](https://www.npmjs.com/package/holidayfyi) | Holiday dates & Easter calculation -- [holidayfyi.com](https://holidayfyi.com/) |

## Links

- [ColorFYI Web App](https://colorfyi.com/) -- Interactive color reference with 16.7M hex colors
- [REST API Documentation](https://colorfyi.com/developers/) -- Free JSON API, no auth required
- [PyPI Package](https://pypi.org/project/colorfyi/) -- Python library with CLI and MCP server
- [npm Package](https://www.npmjs.com/package/@fyipedia/colorfyi) -- TypeScript library, zero dependencies
- [GitHub](https://github.com/fyipedia/colorfyi-vscode) -- Extension source code
- [Issues](https://github.com/fyipedia/colorfyi-vscode/issues) -- Report bugs or request features

## License

MIT
