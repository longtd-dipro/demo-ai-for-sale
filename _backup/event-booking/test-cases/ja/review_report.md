# TCレビューレポート — イベント予約（一覧 + 詳細） — v2

**レビュアー:** Claude AI
**レビュー対象:** `testing/event-booking/v2/vn/test-cases.md`
**照合対象:** `testing/event-booking/v2/vn/analysis.md`、`testing/event-booking/v2/vn/plan-tcs.md`
**レビュー日:** 2026-07-10
**TC総数:** 100（Event List 51 + Event Detail 49）

---

## 概要

| Tier | Issue数 |
|------|-----------|
| 🔴 Critical | 0 |
| 🟠 Major | 3 |
| 🟡 Minor | 2 |
| **合計** | **5** |

**判定:** NEEDS FIX
> Criticalはないが、QCへのhandoff前に修正すべきMajor issueが3件ある。

**良かった点:** C1（AC Coverage）— `analysis.md`の34件のACすべてに≥1件のPositive TCが正しく紐づいており、漏れているACはない。C2（Test Data）とC3（Expected Result）もいずれもpass — 100件のTC中、placeholderや曖昧なexpected resultは検出されなかった。

---

## Issue詳細

### 🔴 Critical

*検出されたissueなし。*

### 🟠 Major

| # | TC / AC | 基準 | Issue内容 | 推奨アクション |
|---|---------|----------|-------------|----------------|
| 1 | EVD-015, EVD-018 | M1 — TC Independence | PreconditionがそれぞれTC「EVD-014実施済み」「EVD-017実施済み」となっており、2件の逆遷移TC（Notes Accordion、Sidebar Tab）が他のTCを事前に実行済みであることに直接依存している — TC独立性の原則違反。正しい順序でTCを実行せずにEVD-015やEVD-018だけを単独で実行した場合、再現できない。 | Preconditionを状態の直接記述に書き換え、そのTC自身のStepsに該当状態へ遷移させる手順を追加する。例 EVD-015: Preconditionを「アコーディオンが閉じた状態」に変更し、Stepsを「1. ヘッダーをクリックして開く<br>2. 再度ヘッダーをクリックして閉じる」に変更する。EVD-018も同様に修正する。 |
| 2 | EVL-025 / AC-12, AC-13 | M2 — Negative Coverage（Traceability） | EVL-025は有効な異常系TC（Tab+Categoryの組み合わせで結果0件→空状態）だが、Traceability ID列が`N/A`のままAC-12/AC-13に紐づいていない。結果として、traceabilityマトリクスを照合するとAC-12とAC-13はPositive TCのみで異常系が不足していると誤認される — 実際には異常系TCは存在しており、IDの紐付け漏れが原因。 | EVL-025のTraceability IDを`N/A`から`AC-12, AC-13`に修正する。 |
| 3 | AC-08（Pagination） | M2 — Negative Coverage | Paginationの既存4TC（EVL-038→041）はいずれもUI/Logic/Dataとして有効だが、不正なページ番号を直接URLでアクセスするケース（例: `/events?page=999`、`?page=0`、`?page=-1`）の異常系TCがない — EVL-043で直接URLアクセス/ブックマークが有効であることが既に確認されているため、実際にテストすべき入力経路である。 | 異常系TCを1件追加する: `/events?page=999`（総ページ数を超える）にアクセス → システムが適切に処理する（最終ページへリダイレクト、または明確な空状態を表示）、白画面クラッシュにならないこと。 |

### 🟡 Minor

| # | TC / AC | 基準 | Issue内容 | 推奨アクション |
|---|---|---|---|---|
| 1 | TC 29件（Category = 「データ」「境界値」「動作(Web)」「UI（デスクトップ）」） | N1 — Format Consistency | スキル`rbt_manual_testing`のOutput Formatでは、Categoryカラムはcomponent-levelの4値（UI/Validate/動作/ロジック）とflow-levelの3値（Happy Path/異常系/Security）のみを規定している。本ファイルでは元のリストにない拡張値を4つ追加使用している: 「データ」（11TC）、「境界値」（5TC）、「動作(Web)」（9TC）、「UI（デスクトップ）」（4TC） — 合計100件中29件。これらの値自体は分かりやすくfilterにも有用だが、元の規約と一致しておらず、Excelテンプレート側にCategory列の固定dropdown検証がある場合はズレが生じる可能性がある。 | 次のいずれかを選択する: (a) 拡張値をそのまま維持しつつ、`plan-tcs.md`/`test-cases.md`に本モジュール独自の運用ルールとして正式に明記する、または (b) Excelテンプレートとの厳密な整合が必要な場合は元の4値に統合する（例: 「データ」→「UI」、「境界値」→「ロジック」、「動作(Web)」/「UI（デスクトップ）」→「動作」）。 |
| 2 | Event List / Event Detail — Testing Dimensions（Web） | N2 — Platform Fit | `testing_dimensions/SKILL.md`のWeb Platform > Responsive & Layoutでは、Zoom 125%/150%のテスト（ウィンドウリサイズだけでなく）が求められている。本ファイルにはListに対するリサイズTC（EVL-045、768pxへ）はあるが、両Screenとも専用のZoom TCがない。 | 各Screenに1件ずつ追加する: 「ブラウザを125%・150%にズームしてもレイアウトが崩れず、文字が欠けないことを確認する」。 |

---

## レビュー対象者向けチェックリスト

**handoff前に必須修正（Critical）:**
- [ ]（なし）

**handoff前に推奨修正（Major）:**
- [ ] EVD-015とEVD-018のPrecondition/Stepsを、他TCを参照しない形に書き換える
- [ ] EVL-025のTraceability IDを`AC-12, AC-13`に修正する
- [ ] Paginationに異常系TC（URL経由の不正なページ番号アクセス）を追加する

**後回し可（Minor）:**
- [ ] Categoryカラムの拡張値の運用ルールを統一する（明記して維持、または元の4値に統合）
- [ ] Event List / Event Detailそれぞれに Zoom 125%/150% のTCを追加する

---

> 上記のMajor 3件・Minor 2件は `test-cases.md` v3（`testing/event-booking/v3/`）で反映済み。
