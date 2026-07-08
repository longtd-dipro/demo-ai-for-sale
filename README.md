# Kit-Demo — AI Agent BMAD Workflow

Demo dự án minh họa toàn bộ quy trình phát triển phần mềm được tự động hóa bởi các AI Agent, từ phân tích yêu cầu đến triển khai giao diện.

**Domain:** Hệ thống đặt chỗ sự kiện (Event Booking Platform) — VAS Japan

---

## Cấu trúc dự án

```
AI_DEMO_VIDEO_2/
├── repositories/
│   └── vas-user/          # Frontend — Next.js 16 / React 19 / TypeScript
├── source/                # Docs root (SPEC, DESIGN, tasks, test-cases)
│   ├── index.md
│   ├── customer-brief.md  # Yêu cầu từ khách hàng (JA / EN / VI)
│   └── features/
│       └── event-booking/
│           ├── SPEC.md              # BA output
│           ├── design_spec.md       # Designer spec (pixel-level)
│           ├── test-cases/          # QC output
│           │   ├── analysis.md
│           │   ├── plan-tcs.md
│           │   └── test-cases.md
│           └── vas-user/
│               ├── DESIGN.md        # Tech Lead Design output
│               └── tasks/           # Tech Lead Tasks output
│                   ├── task-1-event-list.md
│                   ├── task-2-event-detail.md
│                   ├── task-3-checkout.md
│                   └── task-4-success-popup.md
├── .claude/               # AI Agent configs & rules
│   ├── agents/            # Agent definitions
│   ├── commands/          # Slash commands
│   └── rules/             # Coding style, security, stack constraints
├── AGENTS.md              # Project rules for all AI agents
├── POLICIES.md            # AI behavior policy
├── mkdocs.yml             # Docs site config
└── customer-brief.md      # Customer requirements brief
```

---

## BMAD Workflow

| Bước | Agent | Output |
|---|---|---|
| 0 | Init | `AGENTS.md` + context templates |
| 1 | **BA** | `SPEC.md` |
| 2a | **Tech Lead Design** | `DESIGN.md` |
| 2b | **QC** | `test-cases/` |
| 2c | **Designer** | Figma frames |
| 3 | **Tech Lead Tasks** | `tasks/task-*.md` |
| 4 | **PM** | `PLAN.md` |
| 5 | **Frontend Dev** | Source code |
| 6 | **QA** | QA Report |
| 7 | **QC Automation** | Playwright E2E |

---

## Chạy nhanh

### Docs site (MkDocs)
```bash
pip3 install mkdocs-material mkdocs-awesome-pages-plugin
mkdocs serve
# → http://127.0.0.1:8000
```

### Frontend app
```bash
cd repositories/vas-user
npm install
npm run dev
# → http://localhost:3000/events
```

---

## Màn hình demo

| Route | Màn hình |
|---|---|
| `/events` | Danh sách sự kiện |
| `/events/[id]` | Chi tiết sự kiện |
| `/checkout` | Thanh toán |
| `/checkout` (popup) | Đặt chỗ thành công |

---

## Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 16 / React 19 / TypeScript |
| State | Redux Toolkit |
| Data | Mock data (no API) |
| Docs | MkDocs Material |
| Design | Figma (AI DESIGN page) |
| Font | Noto Sans JP |
