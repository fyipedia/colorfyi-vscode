import * as vscode from "vscode";
import {
  getColorInfo,
  contrastRatio,
  harmonies,
  generateShades,
  simulateColorBlindness,
  textColorForBg,
  type ColorInfo,
  type ContrastResult,
  type HarmonySet,
  type ShadeStep,
  type ColorBlindResult,
} from "@fyipedia/colorfyi";

// Hex color regex: #RGB, #RRGGBB, or bare 6-digit hex in common patterns
const HEX_PATTERN =
  /(?:#([0-9a-fA-F]{3}){1,2}\b)|(?:(?:(?:color|background|bg|fill|stroke|border)[-_]?(?:color)?|0x)\s*[:=]\s*['"]?([0-9a-fA-F]{6})\b)/g;

// Stricter pattern for standalone 6-digit hex (used for hover only)
const STRICT_HEX = /#([0-9a-fA-F]{3}){1,2}\b/g;

// ─── Decoration Cache ───────────────────────────────────────────────
const decorationCache = new Map<string, vscode.TextEditorDecorationType>();

function getDecoration(hex6: string): vscode.TextEditorDecorationType {
  const cached = decorationCache.get(hex6);
  if (cached) return cached;

  const textColor = textColorForBg(hex6);
  const dec = vscode.window.createTextEditorDecorationType({
    before: {
      contentText: " ",
      width: "0.8em",
      height: "0.8em",
      margin: "0 0.2em 0 0",
      border: "1px solid #888",
      backgroundColor: `#${hex6}`,
    },
    // Add subtle underline to the matched color
    textDecoration: `none; border-bottom: 2px solid #${hex6}`,
  });
  decorationCache.set(hex6, dec);
  return dec;
}

function clearDecorations(): void {
  for (const dec of decorationCache.values()) {
    dec.dispose();
  }
  decorationCache.clear();
}

// ─── Normalize hex ──────────────────────────────────────────────────
function normalizeHex(raw: string): string {
  let hex = raw.replace("#", "");
  if (hex.length === 3) {
    hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
  }
  return hex.toUpperCase();
}

function extractHexFromMatch(match: RegExpExecArray): string {
  // match[0] is the full match
  // For #-prefixed: match[1] is last capture group
  // For property-based: match[2] is the hex
  const raw = match[0];
  if (raw.startsWith("#")) {
    return normalizeHex(raw);
  }
  if (match[2]) {
    return normalizeHex(match[2]);
  }
  return normalizeHex(raw);
}

// ─── Decoration Provider ────────────────────────────────────────────
function updateDecorations(editor: vscode.TextEditor): void {
  const config = vscode.workspace.getConfiguration("colorfyi");
  if (!config.get<boolean>("enableDecorations", true)) return;

  const languages = config.get<string[]>("languages", []);
  if (languages.length > 0 && !languages.includes(editor.document.languageId)) return;

  // Group ranges by hex color
  const rangesByColor = new Map<string, vscode.Range[]>();
  const text = editor.document.getText();
  HEX_PATTERN.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = HEX_PATTERN.exec(text)) !== null) {
    const hex6 = extractHexFromMatch(match);
    if (!hex6 || hex6.length !== 6) continue;

    const startPos = editor.document.positionAt(match.index);
    const endPos = editor.document.positionAt(match.index + match[0].length);
    const range = new vscode.Range(startPos, endPos);

    const existing = rangesByColor.get(hex6);
    if (existing) {
      existing.push(range);
    } else {
      rangesByColor.set(hex6, [range]);
    }
  }

  // Clear previous decorations that are no longer present
  for (const [hex, dec] of decorationCache) {
    if (!rangesByColor.has(hex)) {
      dec.dispose();
      decorationCache.delete(hex);
    }
  }

  // Apply decorations
  for (const [hex, ranges] of rangesByColor) {
    const dec = getDecoration(hex);
    editor.setDecorations(dec, ranges);
  }
}

// ─── Hover Provider ─────────────────────────────────────────────────
class ColorHoverProvider implements vscode.HoverProvider {
  provideHover(
    document: vscode.TextDocument,
    position: vscode.Position,
  ): vscode.Hover | undefined {
    const config = vscode.workspace.getConfiguration("colorfyi");
    if (!config.get<boolean>("enableHover", true)) return;

    const range = document.getWordRangeAtPosition(position, /#[0-9a-fA-F]{3,6}\b/);
    if (!range) return;

    const word = document.getText(range);
    const hex6 = normalizeHex(word);
    if (hex6.length !== 6) return;

    try {
      const info = getColorInfo(hex6);
      const cr = contrastRatio(hex6, "FFFFFF");
      const crBlack = contrastRatio(hex6, "000000");
      const bestText = textColorForBg(hex6);

      const md = new vscode.MarkdownString();
      md.isTrusted = true;
      md.supportHtml = true;

      // Color swatch
      md.appendMarkdown(
        `<span style="background-color:#${hex6};color:#${bestText};padding:2px 12px;border-radius:3px;font-weight:bold;">&nbsp;#${hex6}&nbsp;</span>\n\n`,
      );

      // Color spaces
      md.appendMarkdown(`| Space | Value |\n|---|---|\n`);
      md.appendMarkdown(
        `| **RGB** | rgb(${info.rgb.r}, ${info.rgb.g}, ${info.rgb.b}) |\n`,
      );
      md.appendMarkdown(
        `| **HSL** | hsl(${info.hsl.h.toFixed(0)}°, ${info.hsl.s.toFixed(0)}%, ${info.hsl.l.toFixed(0)}%) |\n`,
      );
      md.appendMarkdown(
        `| **HSV** | hsv(${info.hsv.h.toFixed(0)}°, ${info.hsv.s.toFixed(0)}%, ${info.hsv.v.toFixed(0)}%) |\n`,
      );
      md.appendMarkdown(
        `| **CMYK** | cmyk(${info.cmyk.c.toFixed(0)}%, ${info.cmyk.m.toFixed(0)}%, ${info.cmyk.y.toFixed(0)}%, ${info.cmyk.k.toFixed(0)}%) |\n`,
      );
      md.appendMarkdown(
        `| **OKLCH** | oklch(${info.oklch.l.toFixed(3)}, ${info.oklch.c.toFixed(3)}, ${info.oklch.h.toFixed(1)}°) |\n`,
      );

      // Contrast
      md.appendMarkdown(`\n**WCAG Contrast**\n\n`);
      md.appendMarkdown(
        `vs White: **${cr.ratio.toFixed(2)}:1** ${cr.aa ? "✅ AA" : "❌ AA"} ${cr.aaa ? "✅ AAA" : ""}\n\n`,
      );
      md.appendMarkdown(
        `vs Black: **${crBlack.ratio.toFixed(2)}:1** ${crBlack.aa ? "✅ AA" : "❌ AA"} ${crBlack.aaa ? "✅ AAA" : ""}\n\n`,
      );

      // Quick actions
      md.appendMarkdown(
        `[Palette](command:colorfyi.generatePalette) · [Harmonies](command:colorfyi.harmonies) · [Blindness](command:colorfyi.simulateBlindness)\n\n`,
      );
      md.appendMarkdown(
        `*Powered by [colorfyi](https://colorfyi.com/)*`,
      );

      return new vscode.Hover(md, range);
    } catch {
      return undefined;
    }
  }
}

// ─── Commands ───────────────────────────────────────────────────────

async function getHexInput(prompt: string): Promise<string | undefined> {
  // Try to get from cursor first
  const editor = vscode.window.activeTextEditor;
  if (editor) {
    const selection = editor.selection;
    const range = selection.isEmpty
      ? editor.document.getWordRangeAtPosition(selection.active, /#?[0-9a-fA-F]{3,6}\b/)
      : selection;
    if (range) {
      const word = editor.document.getText(range);
      const hex = normalizeHex(word);
      if (/^[0-9A-F]{6}$/.test(hex)) return hex;
    }
  }

  const input = await vscode.window.showInputBox({
    prompt,
    placeHolder: "#FF6B35 or FF6B35",
    validateInput: (v) => {
      const h = normalizeHex(v);
      return /^[0-9A-F]{6}$/.test(h) ? null : "Enter a valid hex color (e.g. #FF6B35)";
    },
  });
  return input ? normalizeHex(input) : undefined;
}

async function colorInfoCommand(): Promise<void> {
  const hex = await getHexInput("Enter a hex color");
  if (!hex) return;

  const info = getColorInfo(hex);
  const cr = contrastRatio(hex, "FFFFFF");
  const crBlack = contrastRatio(hex, "000000");
  const bestText = textColorForBg(hex);

  const panel = vscode.window.createWebviewPanel(
    "colorfyi.info",
    `Color: #${hex}`,
    vscode.ViewColumn.Beside,
    { enableScripts: false },
  );

  panel.webview.html = buildColorInfoHtml(hex, info, cr, crBlack, bestText);
}

async function contrastCheckCommand(): Promise<void> {
  const hex1 = await getHexInput("Enter foreground color");
  if (!hex1) return;
  const hex2Input = await vscode.window.showInputBox({
    prompt: "Enter background color",
    placeHolder: "#FFFFFF",
    validateInput: (v) => {
      const h = normalizeHex(v);
      return /^[0-9A-F]{6}$/.test(h) ? null : "Enter a valid hex color";
    },
  });
  if (!hex2Input) return;
  const hex2 = normalizeHex(hex2Input);

  const cr = contrastRatio(hex1, hex2);

  const panel = vscode.window.createWebviewPanel(
    "colorfyi.contrast",
    `Contrast: #${hex1} vs #${hex2}`,
    vscode.ViewColumn.Beside,
    { enableScripts: false },
  );

  panel.webview.html = buildContrastHtml(hex1, hex2, cr);
}

async function generatePaletteCommand(): Promise<void> {
  const hex = await getHexInput("Enter a hex color for Tailwind palette");
  if (!hex) return;

  const shades = generateShades(hex);

  const panel = vscode.window.createWebviewPanel(
    "colorfyi.palette",
    `Palette: #${hex}`,
    vscode.ViewColumn.Beside,
    { enableScripts: false },
  );

  panel.webview.html = buildPaletteHtml(hex, shades);
}

async function harmoniesCommand(): Promise<void> {
  const hex = await getHexInput("Enter a hex color for harmonies");
  if (!hex) return;

  const h = harmonies(hex);

  const panel = vscode.window.createWebviewPanel(
    "colorfyi.harmonies",
    `Harmonies: #${hex}`,
    vscode.ViewColumn.Beside,
    { enableScripts: false },
  );

  panel.webview.html = buildHarmoniesHtml(hex, h);
}

async function simulateBlindnessCommand(): Promise<void> {
  const hex = await getHexInput("Enter a hex color for blindness simulation");
  if (!hex) return;

  const result = simulateColorBlindness(hex);

  const panel = vscode.window.createWebviewPanel(
    "colorfyi.blindness",
    `Color Blindness: #${hex}`,
    vscode.ViewColumn.Beside,
    { enableScripts: false },
  );

  panel.webview.html = buildBlindnessHtml(hex, result);
}

async function pickColorCommand(): Promise<void> {
  const hex = await getHexInput("Enter or pick a hex color");
  if (!hex) return;

  const editor = vscode.window.activeTextEditor;
  if (!editor) return;

  const info = getColorInfo(hex);
  const items = [
    { label: `#${hex}`, description: "Hex" },
    { label: `rgb(${info.rgb.r}, ${info.rgb.g}, ${info.rgb.b})`, description: "RGB" },
    {
      label: `hsl(${info.hsl.h.toFixed(0)}, ${info.hsl.s.toFixed(0)}%, ${info.hsl.l.toFixed(0)}%)`,
      description: "HSL",
    },
    {
      label: `oklch(${info.oklch.l.toFixed(3)} ${info.oklch.c.toFixed(3)} ${info.oklch.h.toFixed(1)})`,
      description: "OKLCH",
    },
  ];

  const pick = await vscode.window.showQuickPick(items, {
    placeHolder: "Select format to insert",
  });
  if (!pick) return;

  editor.edit((edit) => {
    edit.replace(editor.selection, pick.label);
  });
}

// ─── HTML Builders ──────────────────────────────────────────────────

function baseStyles(): string {
  return `
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 20px; max-width: 600px; margin: 0 auto; color: var(--vscode-foreground); background: var(--vscode-editor-background); }
    .swatch { width: 100%; height: 80px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 20px; font-weight: bold; margin-bottom: 16px; }
    table { width: 100%; border-collapse: collapse; margin: 12px 0; }
    td, th { padding: 6px 12px; text-align: left; border-bottom: 1px solid var(--vscode-widget-border); }
    th { font-weight: 600; }
    .row { display: flex; gap: 8px; flex-wrap: wrap; margin: 8px 0; }
    .chip { padding: 4px 12px; border-radius: 4px; font-size: 12px; font-weight: 600; display: inline-flex; align-items: center; gap: 4px; }
    .pass { background: #22c55e20; color: #22c55e; }
    .fail { background: #ef444420; color: #ef4444; }
    .color-box { width: 48px; height: 48px; border-radius: 6px; display: inline-block; border: 1px solid #888; }
    .palette-row { display: flex; gap: 0; margin: 12px 0; border-radius: 8px; overflow: hidden; }
    .palette-cell { flex: 1; height: 56px; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 600; }
    h2 { margin: 20px 0 8px; font-size: 16px; }
    .footer { margin-top: 24px; padding-top: 12px; border-top: 1px solid var(--vscode-widget-border); font-size: 12px; opacity: 0.7; }
    .footer a { color: var(--vscode-textLink-foreground); }
  `;
}

function buildColorInfoHtml(
  hex: string,
  info: ColorInfo,
  crWhite: ContrastResult,
  crBlack: ContrastResult,
  bestText: string,
): string {
  return `<!DOCTYPE html><html><head><style>${baseStyles()}</style></head><body>
    <div class="swatch" style="background:#${hex};color:#${bestText};">#${hex}</div>
    <h2>Color Spaces</h2>
    <table>
      <tr><th>Space</th><th>Value</th></tr>
      <tr><td>HEX</td><td>#${hex}</td></tr>
      <tr><td>RGB</td><td>rgb(${info.rgb.r}, ${info.rgb.g}, ${info.rgb.b})</td></tr>
      <tr><td>HSL</td><td>hsl(${info.hsl.h.toFixed(1)}°, ${info.hsl.s.toFixed(1)}%, ${info.hsl.l.toFixed(1)}%)</td></tr>
      <tr><td>HSV</td><td>hsv(${info.hsv.h.toFixed(1)}°, ${info.hsv.s.toFixed(1)}%, ${info.hsv.v.toFixed(1)}%)</td></tr>
      <tr><td>CMYK</td><td>cmyk(${info.cmyk.c.toFixed(1)}%, ${info.cmyk.m.toFixed(1)}%, ${info.cmyk.y.toFixed(1)}%, ${info.cmyk.k.toFixed(1)}%)</td></tr>
      <tr><td>Lab</td><td>lab(${info.lab.l.toFixed(2)}, ${info.lab.a.toFixed(2)}, ${info.lab.b.toFixed(2)})</td></tr>
      <tr><td>OKLCH</td><td>oklch(${info.oklch.l.toFixed(3)}, ${info.oklch.c.toFixed(3)}, ${info.oklch.h.toFixed(1)}°)</td></tr>
    </table>
    <h2>WCAG Contrast</h2>
    <table>
      <tr><th>Background</th><th>Ratio</th><th>AA</th><th>AA Large</th><th>AAA</th></tr>
      <tr>
        <td>White (#FFF)</td>
        <td>${crWhite.ratio.toFixed(2)}:1</td>
        <td><span class="chip ${crWhite.aa ? "pass" : "fail"}">${crWhite.aa ? "Pass" : "Fail"}</span></td>
        <td><span class="chip ${crWhite.aaLarge ? "pass" : "fail"}">${crWhite.aaLarge ? "Pass" : "Fail"}</span></td>
        <td><span class="chip ${crWhite.aaa ? "pass" : "fail"}">${crWhite.aaa ? "Pass" : "Fail"}</span></td>
      </tr>
      <tr>
        <td>Black (#000)</td>
        <td>${crBlack.ratio.toFixed(2)}:1</td>
        <td><span class="chip ${crBlack.aa ? "pass" : "fail"}">${crBlack.aa ? "Pass" : "Fail"}</span></td>
        <td><span class="chip ${crBlack.aaLarge ? "pass" : "fail"}">${crBlack.aaLarge ? "Pass" : "Fail"}</span></td>
        <td><span class="chip ${crBlack.aaa ? "pass" : "fail"}">${crBlack.aaa ? "Pass" : "Fail"}</span></td>
      </tr>
    </table>
    <p>Best text color: <span class="color-box" style="background:#${bestText};width:24px;height:24px;vertical-align:middle;"></span> #${bestText}</p>
    <div class="footer">Powered by <a href="https://colorfyi.com/">colorfyi</a> · <a href="https://pypi.org/project/colorfyi/">PyPI</a> · <a href="https://www.npmjs.com/package/@fyipedia/colorfyi">npm</a></div>
  </body></html>`;
}

function buildContrastHtml(hex1: string, hex2: string, cr: ContrastResult): string {
  const text1 = textColorForBg(hex1);
  const text2 = textColorForBg(hex2);
  return `<!DOCTYPE html><html><head><style>${baseStyles()}
    .compare { display: flex; gap: 12px; margin: 12px 0; }
    .compare-box { flex: 1; height: 80px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 18px; }
    .preview { padding: 16px; border-radius: 8px; margin: 12px 0; font-size: 16px; }
  </style></head><body>
    <h2>Contrast Check</h2>
    <div class="compare">
      <div class="compare-box" style="background:#${hex1};color:#${text1};">#${hex1}</div>
      <div class="compare-box" style="background:#${hex2};color:#${text2};">#${hex2}</div>
    </div>
    <table>
      <tr><th>Metric</th><th>Result</th></tr>
      <tr><td>Contrast Ratio</td><td><strong>${cr.ratio.toFixed(2)}:1</strong></td></tr>
      <tr><td>WCAG AA (Normal Text)</td><td><span class="chip ${cr.aa ? "pass" : "fail"}">${cr.aa ? "Pass" : "Fail"}</span></td></tr>
      <tr><td>WCAG AA (Large Text)</td><td><span class="chip ${cr.aaLarge ? "pass" : "fail"}">${cr.aaLarge ? "Pass" : "Fail"}</span></td></tr>
      <tr><td>WCAG AAA (Normal Text)</td><td><span class="chip ${cr.aaa ? "pass" : "fail"}">${cr.aaa ? "Pass" : "Fail"}</span></td></tr>
    </table>
    <h2>Preview</h2>
    <div class="preview" style="background:#${hex2};color:#${hex1};">
      The quick brown fox jumps over the lazy dog. <strong>Bold text.</strong>
    </div>
    <div class="preview" style="background:#${hex1};color:#${hex2};">
      The quick brown fox jumps over the lazy dog. <strong>Bold text.</strong>
    </div>
    <div class="footer">Powered by <a href="https://colorfyi.com/">colorfyi</a></div>
  </body></html>`;
}

function buildPaletteHtml(hex: string, shades: ShadeStep[]): string {
  const cells = shades
    .map((s) => {
      const txt = textColorForBg(s.hex);
      return `<div class="palette-cell" style="background:#${s.hex};color:#${txt};">${s.level}<br>#${s.hex}</div>`;
    })
    .join("");

  const rows = shades
    .map(
      (s) =>
        `<tr><td>${s.level}</td><td><span class="color-box" style="background:#${s.hex};width:24px;height:24px;"></span></td><td>#${s.hex}</td></tr>`,
    )
    .join("");

  return `<!DOCTYPE html><html><head><style>${baseStyles()}</style></head><body>
    <h2>Tailwind Palette for #${hex}</h2>
    <div class="palette-row">${cells}</div>
    <table>
      <tr><th>Level</th><th>Swatch</th><th>Hex</th></tr>
      ${rows}
    </table>
    <h2>CSS Variables</h2>
    <pre style="background:var(--vscode-textCodeBlock-background);padding:12px;border-radius:6px;font-size:13px;overflow-x:auto;">:root {\n${shades.map((s) => `  --color-${s.level}: #${s.hex};`).join("\n")}\n}</pre>
    <h2>Tailwind Config</h2>
    <pre style="background:var(--vscode-textCodeBlock-background);padding:12px;border-radius:6px;font-size:13px;overflow-x:auto;">colors: {\n  brand: {\n${shades.map((s) => `    ${s.level}: '#${s.hex}',`).join("\n")}\n  }\n}</pre>
    <div class="footer">Powered by <a href="https://colorfyi.com/">colorfyi</a></div>
  </body></html>`;
}

function buildHarmoniesHtml(hex: string, h: HarmonySet): string {
  function renderGroup(label: string, colors: string[]): string {
    const swatches = colors
      .map((c) => {
        const txt = textColorForBg(c);
        return `<div class="color-box" style="background:#${c};width:64px;height:64px;display:inline-flex;align-items:center;justify-content:center;color:#${txt};font-size:11px;font-weight:600;">#${c}</div>`;
      })
      .join("");
    return `<h2>${label}</h2><div class="row">${swatches}</div>`;
  }

  const baseText = textColorForBg(hex);
  return `<!DOCTYPE html><html><head><style>${baseStyles()}</style></head><body>
    <div class="swatch" style="background:#${hex};color:#${baseText};">Base: #${hex}</div>
    ${renderGroup("Complementary", h.complementary)}
    ${renderGroup("Analogous", h.analogous)}
    ${renderGroup("Triadic", h.triadic)}
    ${renderGroup("Split Complementary", h.splitComplementary)}
    ${renderGroup("Tetradic", h.tetradic)}
    <div class="footer">Powered by <a href="https://colorfyi.com/">colorfyi</a></div>
  </body></html>`;
}

function buildBlindnessHtml(hex: string, result: ColorBlindResult): string {
  const baseText = textColorForBg(hex);
  const types: Array<{ label: string; desc: string; hex: string }> = [
    { label: "Original", desc: "", hex },
    { label: "Protanopia", desc: "Red-blind (~1% of males)", hex: result.protanopia },
    { label: "Deuteranopia", desc: "Green-blind (~6% of males)", hex: result.deuteranopia },
    { label: "Tritanopia", desc: "Blue-blind (~0.01%)", hex: result.tritanopia },
    { label: "Achromatopsia", desc: "Total color blindness", hex: result.achromatopsia },
  ];

  const cards = types
    .map((t) => {
      const txt = textColorForBg(t.hex);
      return `<div style="flex:1;min-width:100px;">
        <div class="color-box" style="width:100%;height:80px;display:flex;align-items:center;justify-content:center;color:#${txt};font-weight:bold;background:#${t.hex};border-radius:8px;">#${t.hex}</div>
        <div style="font-weight:600;margin-top:4px;">${t.label}</div>
        <div style="font-size:12px;opacity:0.7;">${t.desc}</div>
      </div>`;
    })
    .join("");

  return `<!DOCTYPE html><html><head><style>${baseStyles()}</style></head><body>
    <h2>Color Blindness Simulation for #${hex}</h2>
    <div class="row" style="gap:16px;">${cards}</div>
    <h2>Comparison Table</h2>
    <table>
      <tr><th>Type</th><th>Simulated</th><th>Description</th></tr>
      ${types.map((t) => `<tr><td>${t.label}</td><td><span class="color-box" style="width:24px;height:24px;background:#${t.hex};"></span> #${t.hex}</td><td>${t.desc}</td></tr>`).join("")}
    </table>
    <div class="footer">Powered by <a href="https://colorfyi.com/">colorfyi</a></div>
  </body></html>`;
}

// ─── Activation ─────────────────────────────────────────────────────
export function activate(context: vscode.ExtensionContext): void {
  // Hover provider
  const languages = vscode.workspace
    .getConfiguration("colorfyi")
    .get<string[]>("languages", []);

  const selector: vscode.DocumentSelector =
    languages.length > 0
      ? languages.map((lang) => ({ language: lang, scheme: "file" }))
      : [{ scheme: "file" }];

  context.subscriptions.push(
    vscode.languages.registerHoverProvider(selector, new ColorHoverProvider()),
  );

  // Decorations
  if (vscode.window.activeTextEditor) {
    updateDecorations(vscode.window.activeTextEditor);
  }

  context.subscriptions.push(
    vscode.window.onDidChangeActiveTextEditor((editor) => {
      if (editor) updateDecorations(editor);
    }),
  );

  context.subscriptions.push(
    vscode.workspace.onDidChangeTextDocument((event) => {
      const editor = vscode.window.activeTextEditor;
      if (editor && event.document === editor.document) {
        updateDecorations(editor);
      }
    }),
  );

  // Configuration change
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration("colorfyi")) {
        clearDecorations();
        const editor = vscode.window.activeTextEditor;
        if (editor) updateDecorations(editor);
      }
    }),
  );

  // Commands
  context.subscriptions.push(
    vscode.commands.registerCommand("colorfyi.colorInfo", colorInfoCommand),
    vscode.commands.registerCommand("colorfyi.contrastCheck", contrastCheckCommand),
    vscode.commands.registerCommand("colorfyi.generatePalette", generatePaletteCommand),
    vscode.commands.registerCommand("colorfyi.harmonies", harmoniesCommand),
    vscode.commands.registerCommand("colorfyi.simulateBlindness", simulateBlindnessCommand),
    vscode.commands.registerCommand("colorfyi.pickColor", pickColorCommand),
  );
}

export function deactivate(): void {
  clearDecorations();
}
