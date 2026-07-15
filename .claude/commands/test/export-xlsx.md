---
description: Export markdown artifact ra file .xlsx. test-cases.md dùng template thật (Web/App, giữ dropdown); các artifact khác (analysis.md, plan-tcs.md...) mỗi ## section thành 1 sheet, table format chuẩn, <br> thành newline thật. Dùng sau khi review xong artifact.
---

`.md`ファイルを`.xlsx`にエクスポート（Google Sheetsインポート対応）。
日本語コンテンツを完全サポート。

## 使い方

```
/export-xlsx <.mdファイルのパス> [web|app]
```

`web`/`app`パラメータは **`test-cases.md`のエクスポート時のみ必要**（テンプレート選択のため）。
他のアーティファクト（`analysis.md`、`plan-tcs.md`...）にはこのパラメータは不要。

例:
```
/export-xlsx testing/login/test-cases.md web
/export-xlsx testing/login/test-cases.md app
/export-xlsx testing/login/analysis.md
```

## 実行手順

1. ユーザー入力から`.md`ファイルのパスを特定（絶対パスまたはプロジェクトルートからの相対パス）
2. ファイルの存在を確認
3. **ファイルが`test-cases.md`でユーザーが`web`/`app`を指定していない場合** → ユーザーに確認: "Webテンプレートで出力しますか、それともAppテンプレートですか？" スクリプト実行前に確認すること。推測しないこと。
4. スクリプトを実行 — python3を以下の優先順位で解決:
   - `~/.venvs/qa-tools/bin/python3` (venv riêng của dự án, nếu tồn tại)
   - `python3` (system fallback)

```bash
# Resolve python3
PYTHON=$([ -f "$HOME/.venvs/qa-tools/bin/python3" ] && echo "$HOME/.venvs/qa-tools/bin/python3" || echo "python3")

# test-cases.md
$PYTHON .claude/scripts/md_to_xlsx.py <file_path> <web|app>

# artifact khác
$PYTHON .claude/scripts/md_to_xlsx.py <file_path>
```

5. 結果を報告: 作成された`.xlsx`ファイルのパス（入力`.md`ファイルと同じディレクトリ）

## 出力フォーマット

### `test-cases.md`（テンプレート `template/*_Testcase_ForWeb|ForApp_V3.0.xlsx` を使用）

- テンプレートワークブック（WebまたはApp）をベースとして読み込み — `Test view point`、既存のドロップダウン/データ検証を維持
- **TCテーブルがある** `##` セクション（`ID` + `Test Scenario` 列）→ 個別シートを作成、元の`Screen name`シートからクローン（ドロップダウン維持）、シート名はheadingから取得（先頭の連番を除く、最大31文字）。対応するevidenceシート（`<シート名>_evidence`）は各TCシートの直後に追加
- TCデータは**ヘッダー名**（列順序ではなく）に基づいて正しい列にマッピング
- **TCテーブル以外のセクション**（`Test Data Reference`、メモなど）→ シートとして出力（genericスタイル）するが**ワークブックの末尾**に挿入、`Summary`には含めない
- `Summary!C4, C5, ...`: 各TCシート名を正しい順序で自動入力 — テンプレートの"TCs plan"数式（`COUNTA`/`INDIRECT`）がシート名に基づいて自動集計。QCが後でTCを手動修正した場合も対応。`C4`のhyperlinkクイックナビ（存在する場合）は新しいシートを正しく指すように更新
- ドロップダウン（Result、Bug type、Bug Roots）と"No."数式は97行目まで対応（テンプレートの固定範囲）；`Summary`は最大14TCシート（4〜17行目）をサポート — 超過した場合は出力で通知するが自動拡張しない
- OK/NG/PendingとTest view pointの列はQCが実行時に手動入力するため、スクリプトは自動計算しない

### その他のアーティファクト（generic）

- `##` / `###` headingごと → 個別シート（シート名 = heading名、最大31文字）
- フリーテキスト（Summary、メモなど）→ 同シートのテーブル上部に斜体フォントで表示
- markdownテーブル → Excelテーブル: ヘッダー太字+`#46BDC6`背景、1行目固定、テキスト折り返し、罫線
- 列幅は自動調整、最大55文字

### 共通

- セル内の`<br>` → 実際の改行（Alt+Enterスタイル）
- 日本語テキストのエンコーディングは完全サポート

## 注意事項

- 同名の`.xlsx`ファイルが存在する場合は上書き
- `ModuleNotFoundError: openpyxl`エラーが発生した場合: `python3 -m venv ~/.venvs/qa-tools && ~/.venvs/qa-tools/bin/pip install openpyxl` を実行
