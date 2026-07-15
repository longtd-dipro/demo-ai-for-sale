# TC実装プラン: イベント予約機能 (event-booking)

## VU_EVNT_001 — イベント一覧

- **Archetype:** List/Search
- **テスト戦略:**
  - ヒーローバナーの表示要素（タイトル・キャッチコピー・価格・CTAボタン）を1TC/要素でVerifyする
  - カテゴリサイドバーの各チェックボックスが独立して機能すること、複数選択時のOR絞り込み動作をVerifyする
  - イベントカードの表示要素（サムネイル・タグ・評価・価格・詳細ボタン）を確認し、グループバッジとオンラインタグの条件表示をVerifyする
  - ページネーションの「次のページ」「前のページ」「直接ページ番号クリック」をVerifyする
  - フィルタ適用後にカード件数が正しく絞り込まれることをVerifyする
- **UI全体:** ヒーローバナー（上部フルワイド）+ 左サイドバー（カテゴリフィルタ）+ メインコンテンツ（3列グリッド）+ ページネーション（下部）

| Component | Component Type | Risk Level | Technique Flag | 依存関係メモ |
|---|---|---|---|---|
| ヒーローバナー | Static Content | Medium | — | — |
| カテゴリタブナビゲーション | Tab / Button | Medium | Decision Table（タブ切り替え×カード表示） | カテゴリサイドバーと相互作用（どちらを使ってもフィルタ結果が同期する） |
| カテゴリサイドバー（フィルタ） | Checkbox Group | High | Decision Table（複数選択組み合わせ） | カテゴリタブと連動してカードグリッドの表示件数が変わる |
| イベントカード（グリッド） | Card / Link | High | — | カードクリックでVU_EVNT_002に遷移する |
| グループ申し込みバッジ | Badge | Low | — | イベントのグループ対応フラグに依存 |
| オンラインタグ | Badge | Low | — | イベントの開催形式フラグに依存 |
| ページネーション | Pagination | Medium | Boundary（1ページ目・最終ページ・中間ページ） | フィルタ適用中のページネーション動作を確認 |
| 詳細を見るボタン | Button / Link | High | — | クリックでVU_EVNT_002に遷移する |

---

## VU_EVNT_002 — イベント詳細

- **Archetype:** Detail/View
- **テスト戦略:**
  - イベントヘッダー部（有料バッジ・タイトル・説明文）の表示をVerifyする
  - メタ情報4項目（開催日・開催時間・場所・定員）が正しく表示されることをVerifyする
  - 注意事項アコーディオンの展開/折りたたみ動作をVerifyする
  - 右スティッキーサイドバーの申込タイプ切り替え（個人/グループ/副登録あり）が正しく機能することをVerifyする
  - 満席状態では「今すぐ申し込む」ボタンが非活性化されることをVerifyする（AC-2-08）
  - 「今すぐ申し込む」クリックでVU_EVNT_003に遷移することをVerifyする
- **UI全体:** 上部ナビ（戻るリンク・カートアイコン）+ 2カラムレイアウト（左: ギャラリー+講師カード、中央: 詳細情報+カリキュラム+注意事項、右スティッキー: 申込サイドバー）

| Component | Component Type | Risk Level | Technique Flag | 依存関係メモ |
|---|---|---|---|---|
| ナビヘッダー（戻るリンク） | Link / Button | Low | — | クリックでVU_EVNT_001に戻る |
| イベントヘッダー情報（バッジ・タイトル・説明） | Static Content | Medium | — | — |
| サムネイルギャラリー（メイン+3枚サムネイル） | Image Gallery | Low | — | サムネイルクリックでメイン画像が切り替わるか確認 |
| メタ情報（開催日・時間・場所・定員） | Static Content | Medium | — | — |
| 講師プロフィールカード | Static Content | Low | — | — |
| カリキュラムタイムライン | Static Content | Low | — | — |
| 注意事項アコーディオン | Accordion | Medium | State Transition（展開→折りたたみ→展開） | デフォルト展開状態をAMB-03の仮定で確認 |
| 申込タイプ選択（個人/グループ/副登録あり） | Radio Group | High | Decision Table（申込タイプ×価格/UI変化） | 選択タイプによってVU_EVNT_003の表示内容が変わる |
| 参加数セレクター（−/+ボタン） | Number Input / Stepper | High | Boundary（1名・最大50名・残り席数） | 参加数変更で右サイドバーの合計金額が再計算される |
| カートに追加ボタン | Button | Medium | — | Nice to Have機能 — スコープ内だが優先度低 |
| 今すぐ申し込むボタン | Button | High | — | 満席時は非活性化（AC-2-08）、VU_EVNT_003へ遷移する |
| キャンセルポリシーバッジ | Static Content | Low | — | AC-2-07確認 |
| カスタマーサポートリンク | Link | Low | — | — |

---

## VU_EVNT_003 — チェックアウト

- **Archetype:** Wizard（マルチステップフォーム）
- **テスト戦略:**
  - ステップインジケーターの全3ステップが表示され、現在のステップが視覚的に区別されることをVerifyする
  - 参加者情報フォームの各フィールド（氏名・メール・電話番号・会社名・役職）について、それぞれ独立したバリデーションTCを生成する
  - 「今すぐ払う/後で払う」ラジオ切り替えで支払い方法セクションの表示/非表示が正しく動作することをVerifyする
  - 割引コード入力の有効/無効ケース（注文サマリーへの反映）をVerifyする
  - クレジットカード入力フィールド（カード番号・有効期限・CVV・名義）の各バリデーションTCを生成する
  - 「注文を確定する」ボタン押下後に予約確定されVU_EVNT_004が表示されることをVerifyする
  - 決済失敗時のエラーメッセージ表示をVerifyする（AC-3-13）
- **UI全体:** CHECKOUTヘッダー + ステップインジケーター（3ステップ）+ メインフォームエリア（縦スクロール）+ 右スティッキーサマリーパネル

| Component | Component Type | Risk Level | Technique Flag | 依存関係メモ |
|---|---|---|---|---|
| CHECKOUTヘッダー | Static Content | Low | — | — |
| ステップインジケーター | Progress Indicator | Medium | State Transition（ステップ進行） | — |
| ログイン情報エリア（氏名・確認済みバッジ） | Static Content | High | — | ログイン済みユーザー情報を自動表示（AC-3-02） |
| 決済タイミングラジオ（今すぐ/後で） | Radio Group | High | Decision Table（今すぐ/後で × 支払い方法表示） | 「後で払う」選択で支払い方法セクションが非表示になる（AMB-07） |
| 申し込み内容サマリー（イベント名・日付・人数） | Static Content | Medium | — | — |
| 参加者情報フォーム — 氏名フィールド | Textbox | High | Boundary（max: 50文字仮定） | AMB-05参照 |
| 参加者情報フォーム — メールフィールド | Email Input | High | — | — |
| 参加者情報フォーム — 電話番号フィールド | Textbox | High | — | AMB-06参照（日本国内番号） |
| 参加者情報フォーム — 会社名フィールド | Textbox | Medium | Boundary（max: 100文字仮定） | AMB-05参照 |
| 参加者情報フォーム — 役職フィールド | Textbox | Medium | Boundary（max: 50文字仮定） | AMB-05参照 |
| 座席区分選択（ラジオ） | Radio Group | High | — | 区分によって座席選択UIが変わる可能性 |
| 座席選択UI（ホールマップ） | Interactive Map | High | — | 選択した座席番号がサマリーパネルに反映される |
| 割引コード入力欄 | Textbox + Button | Medium | Decision Table（有効コード/無効コード/空白） | 有効時に注文サマリーの割引額・合計金額が更新される |
| 支払い方法（クレジット/銀行振込ラジオ） | Radio Group | High | Decision Table（クレジット/銀行振込 × 入力欄表示） | ラジオ切り替えで表示欄が切り替わる |
| クレジットカード — カード番号フィールド | Textbox | High | — | 16桁数字のみ許容 |
| クレジットカード — 有効期限フィールド | Textbox | High | — | MM/YY形式・過去日付無効 |
| クレジットカード — CVVフィールド | Textbox | High | — | 3〜4桁数字のみ |
| クレジットカード — カード名義フィールド | Textbox | Medium | — | 半角アルファベット |
| 右スティッキーサマリーパネル（小計・割引・合計） | Static Content | High | — | 参加数・割引コード変更に応じてリアルタイム更新される |
| キャンセルポリシー警告文 | Static Content | Medium | — | AC-3-11確認 |
| 注文を確定するボタン | Button | High | — | 押下でVU_EVNT_004表示、決済失敗時はエラー表示 |

---

## VU_EVNT_004 — 予約完了ポップアップ

- **Archetype:** Modal / Confirmation
- **テスト戦略:**
  - ポップアップ表示要素（チェックマークアイコン・完了メッセージ・確認メール案内・予約サマリー）をVerifyする
  - 「一覧に戻る」ボタンクリックでVU_EVNT_001に遷移することをVerifyする
  - ×ボタンでポップアップが閉じることをVerifyする（AMB-10の仮定に基づく）
  - 背景のブラーオーバーレイが正しく表示されることをVerifyする
- **UI全体:** ブラーオーバーレイ背景 + 中央モーダル（480px幅）: グラデーションヘッダーバー + コンテンツエリア（アイコン・テキスト・バッジ・ボタン）+ ×閉じるボタン

| Component | Component Type | Risk Level | Technique Flag | 依存関係メモ |
|---|---|---|---|---|
| ブラーオーバーレイ背景 | Overlay | Low | — | backdrop-filter: blur(4px) + rgba(30,27,75,0.55) |
| グラデーションヘッダーバー | Static Content | Low | — | ピンク→パープルグラデーション |
| チェックマークアイコン（緑丸） | Static Content | Low | — | — |
| 完了メッセージテキスト | Static Content | High | — | AC-4-01確認 |
| 確認メール案内テキスト | Static Content | High | — | AC-4-02確認 |
| 予約サマリーバッジ（イベント名・参加人数） | Static Content | Medium | — | VU_EVNT_003で入力したデータが正しく反映されているか確認（AC-4-04）|
| 一覧に戻るボタン | Button | High | — | クリックでVU_EVNT_001に遷移（AC-4-03） |
| ×閉じるボタン | Button | Medium | — | AMB-10参照 |

---

## 統合テストポイント（画面間データ連携）

| Integration Point | Risk | TC Type |
|---|---|---|
| VU_EVNT_002（参加数）→ VU_EVNT_003（参加人数サマリー） | High | pass-through |
| VU_EVNT_003（参加者情報・金額）→ VU_EVNT_004（予約サマリーバッジ） | High | pass-through |
| VU_EVNT_003（割引コード）→ 注文サマリーパネル（合計金額）| Medium | transformation |

---

## 全体メモ

**テスト環境assumption:**
- ログイン済みユーザーセッションが有効な状態で各TCを実行
- テスト決済には実際のクレジットカードを使用しない（Payment sandboxまたはモック使用）
- イベントデータ（テスト用: 「キャッシュフロー最適化ワークショップ」¥80,000/名）がシステムに登録済み
- 満席テスト用に残席0のイベントデータが別途用意されていること
