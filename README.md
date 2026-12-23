# BrickWall Ideas · 积木立面工坊

> **100% Client-Side 2.5D Modular LEGO Wall Generator for BrickLink Studio 2.0 (`.ldr`)**  
> 纯前端 2.5D 乐高模块化墙面生成器，一键生成 9 套真实乐高建筑风格外墙并直出 BrickLink Studio 2.0 (`.ldr`) 与采购清单。

🌐 **Live Demo / 在线体验**：[https://brickwall-ideas.pages.dev](https://brickwall-ideas.pages.dev)

---

## ✨ Features / 核心特性

- **9 Curated Architectural Styles / 9 套模块化建筑风格** (each equipped with 16–25 authentic LDraw parts):
  1. **Medieval Castle Stone / 中世纪风化古堡石墙** (`18 parts`)
  2. **Vintage Street Brick / 欧式复古街景红砖墙** (`16 parts`)
  3. **Sci-Fi / Cyberpunk Bulkhead / 赛博/科幻基地舱壁** (`17 parts`)
  4. **Japanese Timber & Plaster Wall / 日式白墙木构屋墙** (`18 parts`, deterministic Shinkabe timber pillars)
  5. **Desert Wasteland Adobe / 沙漠废土泥砖墙** (`18 parts`)
  6. **European Macaron Street / 欧式马卡龙街景** (`17 parts`)
  7. **Wild West Saloon Timber / 西部牛仔酒馆木墙** (`17 parts`)
  8. **Mayan Jungle Temple / 玛雅丛林遗迹石墙** (`19 parts`, 2–3 layer stacked protruding temple stone)
  9. **LEGO Creator Modular Facade / 乐高经典街景立面** (`25 parts`, built-in Parisian arched windows, Jazz stained-glass pediments, boutique awnings & cantilevered cornice)
- **Rectangular & Per-Wall 4-Wall Room Builder / 长方形房间与 4 面墙独立调宽**
  - Interactive top-down room footprint schematic (`A / B / C / D`) with **Rect Opposite Sync** and **Per-Wall Independent Width** modes (`6–24` studs wide, `5–16` bricks tall).
  - Flush left/right wall edges and level top studs for effortless 90° butt-joint room assembly on a simple baseplate in BrickLink Studio 2.0.
- **Door & Window Cutouts with Structural Lintels / 门窗挖洞与自动过梁**
  - Solid wall, single window, double windows, single door, and door + window layouts aligned to standard LEGO door/window frame sizes (`1×4×6`, `1×4×3`, etc.), with guaranteed continuous lintels and zero void intrusion.
- **Dual-Layer & Multi-Layer 2.5D LDraw Engine / 双层及多层 2.5D 建模与校验**
  - Built at plate-level precision (`1 brick = 3 plates`), supporting running-bond staggering, 3-plate color strata, SNOT side-stud anchors (`87087` / `4070` / `11211`), and multi-layer stacked relief (`z = -14 / -18 / -26 / -34`).
  - Automated geometry validator checks all coordinates, bounds, overlaps, void clearance, lintels, and SNOT/studded-plate anchoring.
- **Studio 2.0 & Procurement Exports / 一键导出套件**
  - Export **`.ldr`** (BrickLink Studio 2.0 ready), **`.csv`** BOM, **BrickLink Wanted List `.xml`**, and **3× HD `.png`** previews — 100% locally in the browser.
- **Full Bilingual UI / 完整中英双语**：One-click toggle between **简体中文** and **English**, plus built-in Studio 2.0 room assembly & workbench guides.

---

## 🛠️ Tech Stack / 技术栈

- **React 19** + **TypeScript 5** + **Vite 6** + **Tailwind CSS v4**
- Pure client-side SVG 2.5D rendering & procedural LDraw generation (zero backend, static deploy to Cloudflare Pages / Vercel)

---

## 🚀 Local Development / 本地开发

```bash
# Install dependencies / 安装依赖
npm install

# Start dev server / 启动本地开发服务器
npm run dev

# Run automated LDraw coordinate & geometry verification across all 9 themes
# 运行全部 9 套风格的 .ldr 自动化几何校验
npm run verify:ldr

# Build static production bundle (dist/) / 打包生产版本
npm run build
```

---

## 📁 Project Structure / 目录结构

```text
src/
├── components/     # Header, ThemeSelector, ControlPanel, WallPreviewSVG, PartsDrawer, ExportModal, GuideModal
├── data/           # Official LDraw colors (with BrickLink Color IDs) & authentic LDraw part catalog
├── engine/         # Deterministic PRNG, opening planner, 2.5D generator, modular facade builder & validator
├── exporters/      # .ldr (Studio 2.0), CSV BOM, BrickLink Wanted List .xml & HD PNG exporters
├── i18n/           # Complete Simplified Chinese (zh) & English (en) dictionaries
├── themes/         # 9 modular architectural theme configs (easy to extend!)
└── types/          # Shared TypeScript interfaces
scripts/
└── verify-ldr.ts   # Automated geometry & coordinate verification suite (9 themes × 11 scenarios)
```

---

## 📄 License

Released under the [MIT License](./LICENSE).  
*LEGO®, LDraw, and BrickLink Studio are trademarks of their respective owners. This project is an independent fan-made MOC tool.*
