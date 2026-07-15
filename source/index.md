# Kit-Demo — AIエージェント ドキュメント

> **AI駆動の開発パイプライン** — BA・Tech Lead・Designer・QC・PM・Dev の各ロールが連携し、要件定義からテストまでを自動化するBMADフレームワーク。

---

## BMADフローとは

**BMAD（Business · Make · Architect · Deploy）** は、AIエージェントが各専門ロールを担い、フィーチャー開発の全工程をドキュメント駆動で進める開発手法です。各ステップの成果物がそのままプロジェクトの「長期メモリ」として蓄積されます。

---

## フルパイプライン

```mermaid
flowchart TD
    A["🚀 Step 0\n/init-kit\ninit-agent\nAGENTS.md + context templates"] --> B

    B["📋 Step 1  Discovery\n/create-spec\nba-agent\nSPEC.md"] --> C & D & E

    C["🏗️ Step 2a  Design\n/create-design\ntechlead-design-agent\nDESIGN.md per repo"]
    D["🎨 Step 2c  Design\n/create-ui-design\ndesigner-agent\nFigma screens + URL"]
    E["🧪 Step 2b  Design\n/test/analyze-req → plan-tcs → gen-tcs\nqc-agent\nanalysis · plan-tcs · test-cases.md"]

    C --> F
    D --> F
    E --> F

    F["📐 Step 3  Planning\n/create-tasks\ntechlead-tasks-agent\ntasks/task-*.md"] --> G

    G["📅 Step 4  Planning\n/create-plan\npm-agent\nPLAN.md"] --> H

    H["⚙️ Step 5  Build\nPhase 1 BE → Phase 2 API Contract\n→ Phase 3 FE + Mobile parallel\n→ Phase 4 Integration\nbackend · frontend · mobile agents"]

    H --> I & J

    I["✅ Step 6  Verify\nqa-agent\nQA Report — AC verify + unit test coverage"]
    J["🖱️ Step 7  Test\nqc-agent + qc-automation-agent\nExecution Checklist · Bug Report · Playwright E2E"]

    style A fill:#fff,color:#000,stroke:#000,stroke-width:1.5px
    style B fill:#fff,color:#000,stroke:#000,stroke-width:1.5px
    style C fill:#fff,color:#000,stroke:#000,stroke-width:1.5px
    style D fill:#fff,color:#000,stroke:#000,stroke-width:1.5px
    style E fill:#fff,color:#000,stroke:#000,stroke-width:1.5px
    style F fill:#fff,color:#000,stroke:#000,stroke-width:1.5px
    style G fill:#fff,color:#000,stroke:#000,stroke-width:1.5px
    style H fill:#fff,color:#000,stroke:#000,stroke-width:1.5px
    style I fill:#fff,color:#000,stroke:#000,stroke-width:1.5px
    style J fill:#fff,color:#000,stroke:#000,stroke-width:1.5px
```

---

## エージェント一覧

| ロール | エージェント | 担当フェーズ | 主な成果物 |
|---|---|---|---|
| 🚀 Kit Setup | `init-agent` | Setup | `AGENTS.md` + context templates |
| 📋 Business Analyst | `ba-agent` | Discovery | `SPEC.md` |
| 🏗️ Tech Lead Design | `techlead-design-agent` | Design | `DESIGN.md` per repo |
| 📐 Tech Lead Tasks | `techlead-tasks-agent` | Planning | `tasks/task-*.md` |
| 🎨 Designer | `designer-agent` | Design | Figma screens + URL → SPEC |
| 📅 Project Manager | `pm-agent` | Planning | `PLAN.md` |
| 🧪 QC Manual | `qc-agent` | Design → Test | `analysis.md` · `plan-tcs.md` · `test-cases.md` · Execution Checklist · Bug Report |
| 🤖 QC Automation | `qc-automation-agent` | Test | Playwright `.spec.ts` + Execution Report |
| ⚙️ Backend Dev | `backend-agent` | Build | API / Service / Entity / Migration |
| 💻 Frontend Dev | `frontend-agent` | Build | Component / Hook / Store |
| 📱 Mobile Dev | `mobile-agent` | Build | Screen / Provider / API call |
| ✅ QA Engineer | `qa-agent` | Verify | QA Report — AC検証 + テストカバレッジ |

---

## ドキュメント構成

```
features/<feature-name>/
├── SPEC.md                  ← BA — 業務要件・アクター・フロー・AC・画面一覧
├── PLAN.md                  ← PM — 計画・タイムライン・依存関係
├── test-cases/
│   ├── analysis.md          ← QC Step 1 — 要件分析・リスク洗い出し
│   ├── plan-tcs.md          ← QC Step 2 — テスト計画・戦略
│   └── test-cases.md        ← QC Step 3 — 詳細テストケース
└── <repo>/
    ├── DESIGN.md            ← Tech Lead — リポジトリごとの技術設計
    └── tasks/task-*.md      ← Dev実装用の詳細タスク
```

!!! tip "ナビゲーション"
    左側のメニューはフォルダ構造から自動生成されます — 新フィーチャー追加時に `mkdocs.yml` の編集は不要です。

---

## QCエージェント — 3フェーズ運用

QCエージェントはパイプラインの中で **3回** 実行されます：

| タイミング | フェーズ | コマンド | 成果物 |
|---|---|---|---|
| **SPEC完成直後** | Design (Step 2b) | `/test/analyze-req` → `/test/plan-tcs` → `/test/gen-tcs` | `analysis.md` · `plan-tcs.md` · `test-cases.md` |
| **Dev完了後** | Test (Step 7a) | `/test/generate_test_execution_checklist` | Execution Checklist + Bug Report |
| **Test並行** | Test (Step 7c) | `QC Automationとして、feature: <path>` | Playwright `.spec.ts` + Execution Report |

!!! info "QC vs QA vs QC-Automation"
    - **qc-agent** = 手動テストケース（`.md` アーティファクト生成）
    - **qa-agent** = Dev完了後のユニットテスト検証 + カバレッジ確認（コードレベル）
    - **qc-automation-agent** = ブラウザE2Eテスト（`.spec.ts` + レポート）

    3者は互いを補完する関係で、置き換えではありません。
