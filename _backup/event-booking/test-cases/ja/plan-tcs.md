# TC実装計画: イベント予約（一覧 + 詳細） — v2

> Screenの分解は`analysis.md`で確認済みのScreen Inventory（Figma Page 3: `Screen 1 — Event List` node `63:8803`、`Screen 2 — Event Detail` node `63:9004`）に基づく。Componentの順序はUI上の実際の表示順（上から下、左から右）に従う。

## Event List

- **Archetype:** List / Search（一覧・検索型）
- **テストケース戦略:**
  - Sidebarのカテゴリfilter（7チェックボックス）、Tab Bar（種別）、Paginationはそれぞれ独立してテストする — 3つのグループ間の全組み合わせはテストしない
  - 優先的に組み合わせテストする対象: カテゴリfilter + Tab Bar種別（ANDロジック、AMB-03/AC-13） — この2軸がEvent Gridの表示結果に直接影響する主要なfilterであり、結果誤りのリスクが最も高いため
  - Data Display: Event Cardが各フィールド（category badge、group badge、online tag、star rating、価格、日付）を正しくマッピングしているか、AC-02 → AC-06と照合して検証する
  - Event Gridの境界データ: filter後の結果0件、結果1件、ちょうど1ページ分（9件）、1ページを超える件数（PaginationでPage 2への遷移）
- **UI全体:** イベント一覧ページ（`/events`）の構成: Navbar（ロゴ、種別ナビリンク、ユーザーアバター）→ Hero Banner（注目イベント）→ 種別Tab Bar → 2カラムレイアウト（左: Sidebarカテゴリfilter、右: Event Grid 3列×3行）→ ページ下部のPagination。

| Component | Component Type | リスクレベル | Technique Flag | 依存関係の備考 |
|---|---|---|---|---|
| Navbar（ロゴ、ナビリンク セミナー/ワークショップ/勉強会/オンライン、ユーザーアバター） | Static Nav / Icon Button | 低 | — | — |
| Hero Banner（バッジ おすすめイベント、タイトル、説明、価格、CTA、背景） | Banner / Card | 中 | — | CTAは注目イベントのEvent Detailに遷移する（AC-17）；背景がSPECと一致していない（AMB-01） |
| Tab Bar（すべてのイベント / セミナー / ワークショップ / 勉強会 / オンライン） | Tab Group | 中 | Decision Table — カテゴリfilterとのAND組み合わせ（AMB-03/AC-13） | Event Gridの表示結果に影響；Sidebarのカテゴリfilterと組み合わされる |
| Sidebar — カテゴリfilter（件数付き7チェックボックス） | Checkbox group | 中 | EP — カテゴリを0個/1個/複数同時選択 | Event Gridの表示結果に影響；Tab Barと組み合わされる（AMB-02, AMB-03） |
| Event Card（thumbnail、category badge/tag、group badge、online tag、タイトル、日付、star rating、価格） | Card（repeating list item） | 中 | EP — group有無 × online有無 × 価格高低 | 上記すべてのfilter（Category + Tab Bar）にデータが依存；両方のバッジが同時表示されるケースは未確認（AMB-04） |
| Event Card — 「詳細を見る」ボタン | Button (Link) | 中 | — | 対応するEvent Detailに正しく遷移する |
| Pagination（ページ番号1-5） | Pagination control | 低 | Boundary — 最初のページ / 中間のページ / 最後のページ | 表示されるカードのリストに影響；ページ切り替え時も適用中のfilter/tabを維持する |

## Event Detail

- **Archetype:** Detail / View（詳細表示型）
- **テストケース戦略:**
  - EventHeader、Instructor、Curriculum、Info Rowの全静的フィールドのデータマッピングが正しいことを検証する — Event ListでクリックしたEvent Cardのデータと一致しているか照合する（AC-18 → AC-21）
  - 申し込みSidebar（Tab / Dropdown / Quantity / 価格）が主要なインタラクショングループである: タブ「個人/グループ」が他のコンテンツを制御するmasterの役割を持つ（AC-26） — まずTab切り替えを独立してテストし、その後Quantity StepperがBoundary Tier（BR-01, BR-03）に沿って価格を正しく変化させるかを検証する
  - コンポーネント間連携: CTA「今すぐ予約する」が選択中のTabとQuantityのデータを正しく引き継いでCheckoutへ遷移するか（AC-34） — 遷移のみ検証し、Checkoutの内容は検証しない（スコープ外）
  - 存在しないレコード: `/events/:id` に存在しないidでアクセスした場合、クラッシュせずに明確なエラーが表示されること
- **UI全体:** イベント詳細ページ（`/events/:id`）の構成: TopNav（戻るリンク、ページタイトル、カートアイコン）→ メイン2カラム（左: EventHeader + Instructor + Curriculumタイムライン + Notes accordion）→ sticky状態の右Sidebar（申し込みTab + Dropdown + Quantity + 価格 + CTA + ポリシー）。

| Component | Component Type | リスクレベル | Technique Flag | 依存関係の備考 |
|---|---|---|---|---|
| TopNav — 「＜ セミナー詳細に戻る」リンク | Link | 低 | — | Event Listに遷移する；コピー内容が動作と一致していない可能性あり（AMB-07） |
| TopNav — ページタイトル、カートアイコン | Static Text / Icon Button | 低 | — | — |
| EventHeader（バッジ 有料、category tag、タイトル、説明、日付/時間/会場/定員の情報行） | Static Text / Badge | 中 | — | Event Listで対応するEvent Cardのデータと一致している必要がある |
| Instructor（頭文字avatar、氏名、肩書き、経歴） | Card（static info） | 低 | — | avatarは実写真ではなく頭文字表示（AMB-05） |
| Curriculum Timeline（4項目: 開始時刻 + タイトル + 説明） | Timeline（static list） | 低 | — | — |
| Notes Accordion（⚠ 注意事項） | Accordion | 中 | State Transition — 閉じる ⇄ 開く；デフォルト状態: 閉じる（AC-22） | — |
| Sidebar — Tab 個人申し込み / グループ申し込み | Tab Group | 高 | State Transition — タブ選択によりSidebarの内容（dropdown/quantity/価格）が変わる | 下位コンポーネント（dropdown、quantity、価格）を制御する「master」 |
| Sidebar — 申し込み種別ドロップダウン（デフォルト「通常申し込み」） | Dropdown | 中 | — | 選択中の申し込みTabに依存 |
| Sidebar — 参加人数ステッパー（− / 1 / ＋） | Stepper（Number Input） | 高 | Boundary Tier — 最小1 / 最大50（BR-01） | 申し込みTabに依存；下部の価格表示に直接影響 |
| Sidebar — 価格表示（¥80,000 / 1名） | Static Text | 高 | Decision Table — 申し込みTab別の単価 × 参加人数（BR-03） | 申し込みTab + 参加人数ステッパーに依存 |
| Sidebar — 「カートに追加」ボタン | Button | 中 | — | enabled/disabled状態が未確認（AMB-06）；Tab + Quantityに依存 |
| Sidebar — メインCTA「今すぐ予約する」 | Button | 高 | — | 選択中のTab + Quantityのデータを引き継いでCheckoutに遷移する（AC-34） |
| Sidebar — セキュリティバッジ「✅ 安全なオンライン決済を保証しています」 | Static Badge / Text | 低 | — | — |
| Sidebar — サブリンク「カートに直接 ｜ セミナー一覧に戻る」 | Link | 低 | — | 「カートに直接」はカートに追加ボタンの状態に関連（AMB-06）；「セミナー一覧に戻る」はListに遷移する |

## 全体備考
- **テスト環境の前提条件:** Phase 1では静的モックデータを使用する（実際のbackend/APIなし） — filter/価格計算/遷移の動作はすべてFigmaで表示されているモックデータに基づいてテストし、外部環境は不要。

## 変更履歴（History）
- v2（2026-07-09）: `/plan-tcs` — `analysis.md` v2（Figma Page 3ソース）に基づき、Event List + Event Detail向けに初版作成。`v1/plan-tcs.md`のComponent構成を置き換える。
