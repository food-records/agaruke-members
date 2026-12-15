# Shopify注文クーポン併用・会員残高表示（2026-12-15）

ユーザーが枚数の厳密制御を別対応として、先に併用設定を変更するよう指示。公開AGARUKE500と既存EC200円券のcombinesWith.orderDiscountsをtrueへ保存し、商品/配送はfalseを維持。発券時も同じ設定とした。最低額・金額・有効期限・顧客条件・使用回数等の他条件は深い読み戻しで不変を確認。コードや会員識別子はログに記載しない。

会員画面の選択操作は公開券＋交換券1枚を保持し、交換券の選び直しでは前の交換券を置換。チェックアウトで複数の交換券を入力することは禁止していない。別途厳密制御が必要。表示文言も注文割引の併用可へ修正。

カートの特典欄へ、クーポン有無・利用条件・購入予定ptに依存しない会員の現在残高を表示。0pt・負残高を表示し、未取得は確認中、未連携には表示しない。既存storefront_status応答へ、既に取得している会員情報からpointを追加し、追加DB読取・定期処理なし。表示cacheは従来の本人/カートscopeと5分期限を保持。会員ページは既存の残高表示を維持。

## 配信と検証

- source: origin/master `588a2ba408db73316d4fc1a81dbfa5f66da37cce`。clean・remote SHA一致、直前API f16e1f8とbackend34fc7f3の包含を検査。
- API Cloud Build `0c371fcb-fa70-45ca-bfe4-03292744b569`、image `sha256:d53ebe2f974c939b201bb21cc8417b585e1b0f79f9daeb3ef0047829c563b39a`、revision `members-api-coupon-balance-588a2ba-r2`へ100%。初回候補は旧起動command `/server`のため起動不可・配信0%。imageの実行ファイル `/go/bin/api`へ修正したr2で起動・root200・未認証403を確認後に切替。
- backend Cloud Build `2da689ea-a4d4-41a1-94a7-4cc4bc3b9cb6`、image `sha256:bf7d35063ec27503f7212c9420200bb4f1361506e0acc8419578e8c0b17edc08`、revision `shopify-members-coupon-balance-588a2ba`へ100%。root200・未署名proxy400を確認。
- 公開テーマ191605014701のagaruke-benefits.js、agaruke-coupons.js、agaruke-coupons.css、agaruke-members-status.jsを限定更新。事前に4ファイルが従来sourceと一致することを確認し、反映後も4/4のbyte一致を検査。
- Node57件、typecheck、build成功。Firestore EmulatorでShopify adapterとGo全package成功。API応答の実残高、クライアントの0pt/負残高/クーポンなし/未連携、公開券保持と交換券置換を検査。
- 実注文なしの独立guest cartで3,980円→3,280円（公開500円＋既存交換200円、両方applicable）を照合。既存指定テスト会員を使った本番読取でlinked=trueと整数残高を確認。公開proxyの匿名応答はlinked=false・point=null。
- ブラウザ接続hostが利用不可。native Chromeでの確認はユーザー操作との競合を検知して中止したため、登録会員の実画面の目視確認は未実施。注文・決済・ポイント消費・新規発券は行わない。

共通Task `task-9b87df2aa34444d5a4c58c01`。SecretaryはAGARUKEのストア運用としてagarukeに最小限の記録を保存し、会員基盤の実データは転載しない。Driveイベント公開は未承認で保留。
