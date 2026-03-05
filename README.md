# ColorFYI for VS Code

Inline color previews, WCAG contrast checks, 7 color space conversions, Tailwind shade palettes, and color blindness simulation — powered by [colorfyi](https://colorfyi.com/).

## Features

### Inline Color Swatches

Color swatches appear next to hex color codes in your code. Supports `#RGB`, `#RRGGBB`, and common patterns like `color: FF6B35`.

### Rich Hover Info

Hover over any hex color to see:

- All 7 color space values (RGB, HSL, HSV, CMYK, Lab, OKLCH)
- WCAG contrast ratio vs white and black
- Quick links to palette, harmonies, and blindness commands

### Commands

Open the Command Palette (`Cmd+Shift+P` / `Ctrl+Shift+P`) and type "ColorFYI":

| Command | Description |
|---------|-------------|
| **ColorFYI: Color Info** | Full color details in a webview panel |
| **ColorFYI: Contrast Check** | WCAG contrast between two colors |
| **ColorFYI: Generate Tailwind Palette** | Tailwind-style shade palette (50–950) with CSS vars and config |
| **ColorFYI: Color Harmonies** | Complementary, analogous, triadic, split-complementary, tetradic |
| **ColorFYI: Simulate Color Blindness** | Protanopia, deuteranopia, tritanopia, achromatopsia |
| **ColorFYI: Pick Color from Cursor** | Get color at cursor and insert in any format |

### Supported Languages

CSS, SCSS, HTML, JavaScript, TypeScript, React, Vue, Svelte, Python, JSON, YAML, TOML, Markdown, PHP, Ruby, Rust, Go, Java, Kotlin, Swift, Dart, and more. Configurable via settings.

## Settings

| Setting | Default | Description |
|---------|---------|-------------|
| `colorfyi.enableDecorations` | `true` | Show inline color swatches |
| `colorfyi.enableHover` | `true` | Show color info on hover |
| `colorfyi.languages` | 26 languages | Languages to activate features |

## Ecosystem

| Package | Description |
|---------|-------------|
| [colorfyi](https://pypi.org/project/colorfyi/) | Python package — pip install colorfyi |
| [@fyipedia/colorfyi](https://www.npmjs.com/package/@fyipedia/colorfyi) | npm package — npm i @fyipedia/colorfyi |
| [ColorFYI MCP](https://pypi.org/project/colorfyi/) | MCP server for Claude — pip install "colorfyi[mcp]" |
| [colorfyi.com](https://colorfyi.com/) | Interactive web app |
| [colorfyi.com/developers/](https://colorfyi.com/developers/) | API documentation |

## Links

- [Web App](https://colorfyi.com/) — Interactive color converter
- [PyPI](https://pypi.org/project/colorfyi/) — Python package
- [npm](https://www.npmjs.com/package/@fyipedia/colorfyi) — JavaScript/TypeScript package
- [GitHub](https://github.com/fyipedia/colorfyi-vscode) — Extension source code
- [Issues](https://github.com/fyipedia/colorfyi-vscode/issues) — Report bugs

## License

MIT
