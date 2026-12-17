# agaruke-members

2026-12-16：500円券を対象カートで自動選択する改善。URL変更なし、3,800円以上・JPY・他券未選択・有効期限内が条件。利用済みは除外、最終資格判定はShopify。自動更新失敗時は手動選択で再試行。

2026-12-14　[Shopifyのトップ・商品・カート改善](docs/SHOPIFY_DIRECT_ENTRY.md)を公開。配信元 affa370、公開テーマ191605014701の4ファイル再取得一致。

## SEO技術改善（2026-11-01）

[Shopify SEO技術改善](docs/SHOPIFY_SEO_TECHNICAL_20261101.md)：商品間リンク、レスポンシブ画像候補、Organizationの空SNS除外を公開済み（source56f7766）。Node53件成功、公開HTMLを確認。LCP17.6秒・390px実表示の再確認は残課題。食品表示の新情報・決済条件は追加しない。

## おかずチケットの対象（2026-11-01）

本番`reward_catalog/750_side_dish`は700ptで交換し、公開メニューの「おかずメニュー Single Item」カテゴリ（`564ffe32-da1b-4d4e-b4cf-b9c6d0285b8e`）に属する780円以下の商品1点を無料にする。説明文は「780円以下のおかず1点無料」、所持券の価格ラベルは「780円以下のおかず無料」。一般会員の交換済み券は0件で、既存テストUIDの券1件も同じ条件へ更新済み。カテゴリ条件と価格上限はMembers APIからKiosk/Mobileへ渡し、会計見積で判定する。

2026-11-01にAPI source `48b1c7c`をCloud Run revision `members-api-side-label-48b1c7c2`へ100%反映。公開`/rewards`の説明文、revisionのSHA・image digest、トラフィックを確認。実LINE会員の所持券画面は未確認。

**Shopifyの現行仕様と実アカウント受入チェックリスト:** [顧客・LINE連携・全クーポン・ポイント条件](docs/SHOPIFY_DIRECT_ENTRY.md)（2026-10-31照合）。購入pt/交換/返金は本番有効、LINE配信未実施。旧報告の試験停止記述と区別する。

Organization顧客台帳への会員状態投影は`LINE_PROVIDER_ID=food-records-line`を設定した場合だけ有効です。`POST /members/register`成功時に会員フラグを更新し、退会申請時に解除します。顧客台帳の失敗で会員登録・ポイント処理は取り消しません。

FOOD RECORDS メンバーズ ポイントシステム

UIDに依存しない一度限りの配布には、既存の`FR...`シリアルとQRを使う。原子的な引換とキャンペーン単位の重複防止を加えた[運用仕様](docs/POINT_VOUCHERS.md)を参照する。

2026-10-31: EC200pt券の最低額を税込3,800円へ本番反映。地域別冷凍送料990〜2,200円をShopifyへ保存。公式Bundlesはユーザーの権限承認後に導入済み。表示復旧後に3種各1個の在庫連動セット3,980円を公開し、カート追加まで確認済み。通常交換は後述の一時テスト公開へ移行。[反映記録](docs/SHOPIFY_PRICING_RELEASE_20261031.md)。

## 2026年アンケート回答特典（旧テスト方式）

回答者向け500ptは、共通LIFF URL `https://liff.line.me/2000938587-06YmdyJ5/?survey_reward=agaruke-2026-survey-500` から受け取る設計。LIFF認証後、未登録者と同意履歴のない既存会員は規約同意を経て登録する。APIは検証済みLINE UIDを、organization配下の`point_campaigns/agaruke-2026-survey-500/eligible/{uid}`と照合する。本人だけが受け取れ、会員残高・ポイント履歴・受取時刻をFirestore Transactionで一度に更新する。特典は累積ランク対象外。共通リンクにUIDやシリアルを含めない。

運用データはGitへ入れない。`members-api/cmd/survey-reward-provision`は照合シートのTSVを検査し、実回答者25件とテスト用1件を区別する。`--include-test`を付けた場合だけテスト用UIDを別扱いの対象文書として追加する。`--apply`なしでは読取検査のみ。`--apply`でキャンペーンと対象文書を作成し、`--activate`を付けた場合だけ受取を有効にする。有効期限は`--expires`で明示する。既存キャンペーンへの再投入は失敗し、受取済み記録を上書きしない。

2026-10-25にAPIとサイトを本番配信し、テスト用UIDの対象文書1件だけを有効化した。実回答者25件の受取対象登録・一斉配信は未実施。指定テストUIDへのリンク1通はLINE APIで受理されたが、実端末表示と受取操作は未確認。詳細は[配信記録](docs/SURVEY_REWARD_RELEASE_20261025.md)を参照する。

実回答者25人への本配布は、お礼500ptに配布遅延のお詫び200ptを加えた700ptへ変更。旧UID限定方式へ実回答者を追加せず、個別の一度限りのシリアルで配布する。[発行設定と文面](docs/POINT_VOUCHERS.md#今回の配布案2026-11-01)を参照。

2026-11-01に実回答者25人分の700ptシリアルを発行し、LINE到達可能な21人へ個別送信。残る404の4人はメール送信待ちで、3人のアドレスを確認済み、16行目は保留。[本配布記録](docs/SERIAL_700_DISTRIBUTION_20261101.md)。

2026-11-01に安全化したシリアル引換API・LIFFを本番配信し、指定テストUIDへ700ptの個別リンク1通をPushした。実端末での受取は未確認。実回答者向けの発行・送信は未実施。[テスト配信記録](docs/SERIAL_700_TEST_RELEASE_20261101.md)。

## システム概要

LINEミニアプリ（LIFF）を使ったQRコード型ポイント付与システム。
スタッフがスプレッドシートからQRコードを発行し、ユーザーがLINEアプリでスキャンするとポイントが付与される。

## アーキテクチャ

```
[Google Spreadsheet + GAS]
  └─ シリアルナンバー生成・QRコード出力
  └─ Firestore serials コレクションへ書き込み

[ユーザー（LINEアプリ）]
  └─ LIFF URL を開く
  └─ QRコードをスキャン
  └─ ポイント付与結果を表示

[members-site（GitHub Pages）]
  https://members.agaruke.com
  └─ LIFF SDK で LINE 認証
  └─ members-api へリクエスト

[members-api（Cloud Run）]
  https://members-api-438247672947.us-central1.run.app
  └─ LINE API でトークン検証・プロフィール取得
  └─ Firestore でシリアル照合・ポイント更新
```

## ポイント付与フロー

```

1. スタッフ: スプレッドシートに count・point を入力
            → GAS「シリアル管理 > シリアルナンバー生成」を実行
            → Firestore serials/{code} に {point, used: false} で保存
            → 「生成結果」シートにシリアルナンバーと QR コード画像が出力される

2. ユーザー: LINE アプリから LIFF URL を開く
            → LINE ログイン（未ログインの場合）

3. ユーザー: 「QRコードを読み取る」ボタンをタップ
            → liff.scanCodeV2() でカメラ起動・QR スキャン

4. members-site: POST /qrcode { code: "FRXXXXXXXX" } を送信

5. members-api:
   a. Firestore serials/{code} を取得
   b. used: true なら 400 エラー
   c. LINE アクセストークンで /v2/profile を呼び出しユーザー特定
   d. members/{userId} のポイントを加算（未登録なら新規作成）
   e. serials/{code} を used: true にマーク（バッチ書き込み）
   f. 付与後ポイントを返却

6. ユーザー: 画面に「XXX point get!」と現在ポイントが表示される
```

## セルフレジ連携

- kioskが2分有効の`kiosk_token`を含むLIFF URL形式の連携QRを表示し、LIFF内スキャンまたはスマートフォン標準カメラからポイントカードを起動してLINE会員を紐づける。
- kiosk APIはサービス間認証で連携状態を確認し、会員と利用可能クーポンを解決する。QRに会員情報や認証情報は含めない。
- クーポンは会計セッションへ10分予約し、注文確定時に使用済みへ変更する。キャンセル時は利用可能へ戻す。
- 注文確定時に`point`と`total_earned_point`へ100ポイントを冪等加算する。ポイント交換によるクーポン発行は従来どおり利用できる。
- members APIには秘密値`MEMBERS_SERVICE_KEY`を設定し、kiosk APIと同じ値を使用する。

## Firestore コレクション構造

ローカル開発では契約主体である`organization_uuid`をデータ境界とし、
`organizations/{organization_uuid}`配下へ会員カードデータを保存する。
現在の開発対象organizationは`35095fe0-1efc-40ff-bd13-9720c6d09e0f`。
本番は明示的な移行まで従来パスを維持し、`MEMBERS_DATA_LAYOUT=organization`を設定した環境だけ新パスを使用する。

本番Firestoreの棚卸し、再実行可能コピー、検証、切替、ロールバック手順は[`docs/FIRESTORE_MIGRATION.md`](docs/FIRESTORE_MIGRATION.md)を参照する。

| コレクション | ドキュメントID | フィールド |
|---|---|---|
| `serials` | シリアルコード（例: `FRABCD1234`） | `point: int`, `used: bool`, `used_id: string` |
| `members` | LINE UserID | `number: int64`, `name: string`, `point: int` |
| `member_numbers` | 6桁のメンバー番号（例: `000042`） | `user_id: string` |

上表の各コレクションはorganizationレイアウトでは
`organizations/{organization_uuid}/{collection}`として読み替える。

## リポジトリ構成

```
agaruke-members/
├── gas/              Google Apps Script（シリアル生成・QRコード出力）
├── members-site/     LIFF フロントエンド（GitHub Pages）
├── members-api/      Go API サーバー（Cloud Run）
└── square-session/   Square管理画面セッションの補助サービス
```

各ディレクトリの詳細は配下の README を参照。

## GitHub Pages

`master`へ`members-site/**`の変更をpushすると、GitHub Actionsが`members-site/`だけをPagesへ公開する。APIコード、環境変数、認証情報は公開成果物へ含めない。カスタムドメインは`members-site/CNAME`で管理する。

## Shopify直接来店連携（2026-10-28）

[現行仕様](docs/SHOPIFY_DIRECT_ENTRY.md)。LINE認証を共通の入口とし、Shopifyログインを確認できた場合は継続連携、ゲスト購入は今回の注文だけの連携にする。会員番号・手動確認コードの入力を廃止。ゲスト対応EC専用クーポン、一注文100pt、返金取消のコードと回帰検証を追加した。[配信状態・実機試験](docs/SHOPIFY_LINE_FIRST_RELEASE_20261028.md)。LINEからショップを直接開く入口は次段階。

連携済みのお客様向けのヘッダー/カート/チェックアウト表示は[表示仕様・配信記録](docs/SHOPIFY_LINKED_UI_RELEASE_20261028.md)を参照。checkoutの予定pt表示はユーザー指示で撤回し、カートのみで案内する。通常ページの連携表示は5分保持して再照会を省く。[現行変更記録](docs/SHOPIFY_DISPLAY_CACHE_RELEASE_20261028.md)。
## 200円無料クーポンの文言（2026-10-27）

会員クーポンAPIとKiosk連携APIが表示用`title`・`description`を返す。上限200円の「商品」クーポンではアイスコーヒー・冷やし掛川茶を価格上限の例外として案内する。割引判定の正本はorderec APIにあり、文言はMembers APIで管理する。基本トッピングチケットのタイトルはそのまま、説明文は「200円以下の商品・オプションまたは指定ドリンク1点無料。」と返す。旧Kiosk実機の固定サブタイトルは端末更新まで残る。2026-10-28に文言を指定形へ変更した`15fc0bc`をrevision `members-api-wording-15fc0bc`へ100%配信した。


## 判定前の表示・限定テストクーポン（2026-10-28）

ヘッダー描画前（head）へ初期化を移し、未判定の連携案内をCSSで非表示にする。確認済みcacheは同期反映し、連携済み利用者に未連携カードを表示しない。判定中のカードは領域を維持して非表示。

指定されたテスト会員へ、商品小計3,000円以上で500円引き・顧客限定・1回限り・7日間のShopify券を無償付与する。UIDとコードはGit外保護runtimeだけに保持。既存正逆リンクとactive会員を照合し、Shopify discountと会員/全体の券台帳2件を登録するoperator tool（dry-run/明示apply/作成条件/復旧plan）を追加。試験modeは維持し、認証済みAPIから返る固定test券ID/金額/条件/available一致の券だけを利用UIに出す。通常券交換・購入ptの停止は維持。Members APIの変更なし。


## テスト券の名称・自動適用（2026-10-28）

カートのAMTEST個別コードを「テストクーポン：500円引き」へ置換するLiquid snippetを追加。対象prefix/長さだけを変換し、他の割引名は維持。checkoutの標準コードと既存discount/台帳は変更しない。

試験券の適用ボタンをカートと会員ページから撤去し、カートの本人確認済み応答だけに自動設定用の券コードを返す。Ajax cart/update.js discountで設定し、最低金額/顧客/有効期限/回数はShopifyで判定する。別のコード/自動割引がある場合は上書きせず、登録済みコードは再送しない。コードは表示cacheに保持しない。通常ページでは従来どおり追加照会なし。Node14件/型/buildを確認、本番反映・現行カートと会員ページの実確認完了。


## Dawn移行（2026-10-30）

既存のポイントカード連携/クーポン自動適用を引き継いでDawn16へ移行済み（現公開189917102253、移行時189911072941は復元用に保持）。トップ画像バナー上の透明ヘッダーとPC/mobile幅・商品/カートの状態を確認。旧Riseはrollback用に保持。詳細と現況は[配信記録](docs/SHOPIFY_DAWN_RELEASE_20261030.md)。


## トップのコンテンツ追加（2026-10-30）

提案構成をもとにサービス紹介・食べ方・商品説明・FAQ・LINEカード案内を本番反映済み（189917102253）。PC/mobile幅と既存カートのポイントカード/500円引きを確認。既存料理写真と確認済み商品情報を使用。詳細は[配信記録](docs/SHOPIFY_HOME_CONTENT_RELEASE_20261030.md)。


## ヘッダー画像復元（2026-10-31）

元の全幅画像へ戻し、追加コピーを外してVIEW ITEM＋細い矢印のCTAのみを残す。詳細は[配信記録](docs/SHOPIFY_HERO_RESTORE_20261031.md)。


2026-10-31: トップのサービス/商品/食卓コピーをユーザー指定へ差替し、紹介CTAを商品一覧アンカーへ変更。状態は[トップ配信記録](docs/SHOPIFY_HOME_CONTENT_RELEASE_20261030.md)。

2026-10-31: おすすめ3商品をPC横3列・価格/CTA下揃えへ調整。ストアの商品設定は保持。[配信記録](docs/SHOPIFY_HOME_CONTENT_RELEASE_20261030.md)。


2026-10-31: 商品の日英対応は進行中。日本語既定化・3商品名分離・豚角煮説明保存済み。英語CSV登録はChromeのファイルアクセス設定待ち。トップ翻訳は検査済み未配信。[状態・残作業](docs/SHOPIFY_BILINGUAL_RELEASE_20261031.md)。

2026-10-31続報: ファイルアクセスは解決。CSV importは商品へ紐づかず、正式な商品翻訳exportを管理者メールへ出力しdownloadファイル待ち。英語公開/言語切替とトップ翻訳section2件は反映済み、商品英訳は未完了。配信SHA d37bafd、readback一致。

2026-10-31完了: 正式PRODUCT形式CSVで3商品の英語名/説明6件を登録。日英商品表示・内容量・切替・トップ3商品名を公開確認。初回CSVのType誤りを修正。外部LIFF/購入特典文言は日本語を維持。[現況](docs/SHOPIFY_BILINGUAL_RELEASE_20261031.md)。

2026-10-31: トップの紹介/食べ方/FAQ/CTAをテーマ編集画面の日英入力欄へ移行。現行コピーと商品設定を保持するローカル移行tool、Liquid検査完了。[編集方法・状態](docs/SHOPIFY_EDITABLE_CONTENT_20261031.md)。

2026-10-31: 日英のトップ編集欄を公開テーマへ反映しreadback・公開表示確認済み。管理画面iframeの読込停滞によりUI保存操作のみ未確認。両言語は同じテーマ画面の各入力欄で管理。[詳細](docs/SHOPIFY_EDITABLE_CONTENT_20261031.md)。

2026-10-31: ヘッダーCompany（food-records.com）をPC/dropdown/megaとmobile drawer共通で別タブ化するローカルpatch toolを追加。公開Dawn189917102253へ反映済み。日英のPC/drawer属性と英語クリックで別タブが開き元画面が残ることを確認。

2026-10-31: お届けイメージをユーザー指定box-image.pngで公開反映。日英・画像編集対応、公開画像/文章・既存導線とreadbackを確認済み。[状態・継続手順](docs/SHOPIFY_DELIVERY_SECTION_20261031.md)。

2026-10-31: HOW TO ENJOYの冷凍配送アイコンを箱＋複数の密封パックの線画へ変更。トップの独立お届けセクションは画像・文章を保持して非表示。公開日英表示を確認済み。

トップの通知バナーとモバイル画像・SVGアイコンの表示仕様は[記録](docs/SHOPIFY_BANNER_MOBILE_20261031.md)を参照。

2026-10-31: LINE初回500円券`AGARUKE500`を11月30日23:59 JSTまで・商品税込3,800円以上で作成済み。ポイント交換3種は既存の個別発行設定を確認、通常交換は試験modeで停止中。LINE配信未実施。[条件と状態](docs/SHOPIFY_PRICING_RELEASE_20261031.md)。

2026-10-31: ユーザー指示で交換だけを一時公開する独立フラグを追加。購入pt/paid/返金は試験停止を維持、配信なし。[交換テスト反映記録](docs/SHOPIFY_EXCHANGE_TEST_RELEASE_20261031.md)。

2026-10-31: おすすめ商品を紹介直後へ移し、日英の「おいしさの理由」3項目と料理別紹介、専用スマホ画像設定を追加。[現行仕様](docs/SHOPIFY_TASTE_MOBILE_20261031.md)。

2026-10-31: ABOUTの写真をユーザー指定moritsuke-image.pngへ変更し、ABOUTブロックに専用画像設定と日英altを追加。[記録](docs/SHOPIFY_TASTE_MOBILE_20261031.md)。

2026-10-31: おいしさの理由にユーザー指定house-meal.pngを追加し、PC見出し横/スマホ見出し下の画像と日英altを設定。[記録](docs/SHOPIFY_TASTE_MOBILE_20261031.md)。

2026-10-31: おいしさの理由の余白を修正し、見出しの下に写真左/3理由右をまとめた配置へ変更。[現行配置](docs/SHOPIFY_TASTE_MOBILE_20261031.md)。

2026-10-31: おいしさの理由のタイトルをPCの写真右側・説明上へ移動。スマホはタイトル→写真→説明を維持。[配置](docs/SHOPIFY_TASTE_MOBILE_20261031.md)。

2026-10-31: クーポン選択/解除・各ページの適用状態欄と交換券名称を改善。テスト券の自動適用を撤去。[状態と検証](docs/SHOPIFY_COUPON_CONTROLS_RELEASE_20261031.md)。

2026-10-31公開確認: backend coupons-6ee7ebb、theme補正6f08a71。既存200円券の選択・検索中の適用表示・解除/非再適用を実確認。追加交換/決済・LINE配信なし。[記録](docs/SHOPIFY_COUPON_CONTROLS_RELEASE_20261031.md)。

2026-10-31: クーポンの適用状況をヘッダーのバナーへ移し、現在選択/所持券/折りたたみ交換のUIへ再設計。[状態](docs/SHOPIFY_COUPON_UI_RELEASE_20261031.md)。

2026-10-31: YOUR OWN LITTLE TREATにユーザー指定me-time-wide.pngを設定し、トップの最終デザインをレビュー。[現行仕様/確認](docs/SHOPIFY_TASTE_MOBILE_20261031.md)。

2026-10-31公開確認: クーポンのヘッダーバナーとカード型選択画面を反映。backend coupon-ui-cbd14ac、theme最終ce2ec58。PC/スマホ・選択解除・検索へ戻る・トップ重なりなしを実確認。200円券適用と残高を維持、LINE配信なし。[記録](docs/SHOPIFY_COUPON_UI_RELEASE_20261031.md)。

2026-10-31: ユーザー指定でスマホも透明ヘッダーとVIEW ITEMをメイン画像へ重ねる配置へ変更。[現行配置](docs/SHOPIFY_TASTE_MOBILE_20261031.md)。

2026-10-31: 全クーポンのLINE条件・3状態バナーを検討中。未公開draftはfeature branch edce008。Shopifyログインなしの利用フローを説明し、本人限定の範囲は確認中。[未確定事項](docs/SHOPIFY_LINE_BENEFITS_PLAN_20261031.md)。

2026-10-31: スマホVIEW ITEMをアイボリー背景・読みやすい文字と矢印・48px操作高へ調整。[仕様](docs/SHOPIFY_TASTE_MOBILE_20261031.md)。

2026-10-31確定: 500円券を購入歴不問・1人1回へ変更、LINEは任意・購入後案内。バナーは券優先→未連携案内→非表示。[状態](docs/SHOPIFY_PUBLIC_COUPON_RELEASE_20261031.md)。

2026-10-31: 未ログイン時のヘッダーアカウントはShopifyログイン画面への直接リンクに変更。ログイン済みだけ標準アカウントメニューを表示する。LINE認証状態とは別にLiquid customerで判定。[仕様](docs/SHOPIFY_ACCOUNT_ENTRY_20261031.md)。

2026-10-31: 商品/カートの特典カードを統一し、同画面の券選択・解除と購入ポイント付与の開始を実装。[現行仕様・公開状態](docs/SHOPIFY_INLINE_BENEFITS_20261031.md)。

2026-10-31: PCメイン画像を横幅100%・高さ自動の全体表示へ変更し、狭い横幅での画像内ロゴ切れを解消。[仕様](docs/SHOPIFY_TASTE_MOBILE_20261031.md)。

2026-10-31: 一般500円券を「AGARUKEオープン記念！500円OFF」へ改称し、会員ページの所持クーポン一覧にも追加（未LINE認証でも選択可）。条件/コード/期限/ポイントは維持。

2026-10-31: 商品/カートの未連携カードは上部の購入pt欄を非表示とし、登録・連携リンクの下へ「購入前の連携で注文ごと100pt、支払完了後付与」の案内を移動。連携解除UIは未実装。

2026-10-31: マイページの「LINE認証をやり直す」と同じ認証詳細内へ「LINE連携を解除する」を追加。本人・カート照合/旧セッション失効/会員資産保持/再連携/既存注文の遅延支払・返金を実装。[現在仕様](docs/SHOPIFY_DIRECT_ENTRY.md#line連携解除2026-10-31追加)。

2026-10-31: LINE再認証と同じアカウント詳細内へ「LINE連携を解除する」を本番公開（source 8b13f5e）。残高・取得済み券・既存注文を保持し、旧セッションの復活を防止。検査・配信結果と実アカウント受入の残件は[現行仕様](docs/SHOPIFY_DIRECT_ENTRY.md#line連携解除2026-10-31追加)を参照。

2026-10-31購入導線: 商品ページのbuy_buttons.show_dynamic_checkoutをfalseにして「今すぐ購入」を非表示にし、カートを経由する導線へ統一する。テーマ再生成時にも同設定を適用。Shopify未ログイン・LINE連携済みの恒常入口は、Shopifyアカウントのログインと分離したメニュー「ポイントカード・クーポン」→/apps/membersを推奨。後者は提案で未実装。

2026-10-31: メニュー常設/マイページ内「ポイントカード・クーポン」を実装。Shopify未ログインでも会員ページへ進み、Orders/Profileはログイン済みだけ表示。[現行仕様](docs/SHOPIFY_DIRECT_ENTRY.md)参照。

2026-10-31: ユーザーがトップデザインfixを確定。速度改善は見た目を維持する。画像配信/初期通信の簡易調査と推奨順は[速度レビュー](docs/SHOPIFY_PERFORMANCE_REVIEW_20261031.md)。改善実装・インフラ変更は未実施。

2026-10-31: 注文完了画面のLINEポイントカード表示を撤去。初回の裏側連携リクエストと購入ポイントWebhookは維持。[現行仕様](docs/SHOPIFY_DIRECT_ENTRY.md)。

2026-10-31: 商品/カート/トップFAQの発送目安「ご入金確認後、通常3〜5日以内に発送」（暦日）を公開。到着日とは区別。[仕様・公式情報確認](docs/SHOPIFY_DISPATCH_WINDOW_20261031.md)。

2026-10-31: デザインを維持して速度改善を実装。日本語fontの同じ字形をsubset化、画像sizesを適正化、カート読取を共通化し、benefits UIを商品/カートだけへ限定。[測定と実装](docs/SHOPIFY_PERFORMANCE_REVIEW_20261031.md)。

2026-10-31 速度改善を本番反映（43179e9）。モバイルPageSpeed64→70、LCP25.5→7.2s。単発ラボ値。詳細はdocs/SHOPIFY_PERFORMANCE_REVIEW_20261031.md。

2026-10-31: オープン記念500円券はShopify本人の支払済み履歴で使用済み表示・選択禁止・現在選択の自動解除を実装。ゲスト/不確実な履歴はShopifyの最終判定を維持。[仕様](docs/SHOPIFY_LAUNCH_USAGE_20261031.md)。

2026-10-31: 使用済み500円券の選択防止を本番公開（26bf1d6）。実会員/カートで使用済み・選択不可・自動解除を確認。Node38件等成功。詳細は[公開記録](docs/SHOPIFY_LAUNCH_USAGE_20261031.md)。

2026-11-01: OUR MENUに公開3種セットを先行表示するおすすめセット枠を追加。単品3件はその下に保持。商品名・価格・画像は商品情報、紹介文とCTAはテーマ編集の日英欄を使用。テーマ3ファイルのみ配信し、会員/券/ptロジックは変更しない。

2026-11-01: LIFFに店舗/AGARUKE通販の利用先タブ、通販3種の交換・旧取得券一覧・クーポン適用リンクを実装。Node41件/Go Emulator/型/build/UI検証済み。本番未反映・承認待ち。[仕様・公開手順](docs/LIFF_SHOPIFY_TICKETS_20261101.md)。

2026-11-01追記: LIFFの主タブを獲得済み/ポイントを使う、その下の利用先フィルターを店頭・モバイルオーダー/AGARUKE ECへ変更。本番未反映。

2026-11-01公開完了: LIFFの獲得済み/ポイントを使う＋利用先フィルター（店頭・モバイルオーダー/AGARUKE EC）、通販3種交換・既存券表示を公開。API7d4c2b0/画面70a17ac、両API100%、Pages成功。実会員表示・Node43件等検査成功。旧キャッシュ混在も補正。実交換/発券/注文/LINE配信なし。[公開記録](docs/LIFF_SHOPIFY_TICKETS_20261101.md)。

2026-11-01: LINE連携を引き継ぐチケット使用リンク/リッチメニュー入口とUTM保持を実装。Node49件等検査済み、公開準備中。[仕様・入口URL](docs/LINE_SHOP_ENTRY_20261101.md)。

2026-11-01公開完了: チケット使用リンクとリッチメニュー入口でLINE購入連携とUTMを引継ぎ。source895942b/Node100%、実会員の両導線・200円適用を確認しカート未選択へ復元。Node49件等成功。Go/料金/ポイント条件は保持。[入口URL・公開記録](docs/LINE_SHOP_ENTRY_20261101.md)。

## AGARUKEメール個別送信（Gmail API）

確認済みGoogleグループの送信元`agaruke@food-records.com`を、`sakuma@food-records.com`のGmailから使う手動CLIを`tools/gmail_sender/`に追加した。`gmail.send`のみを要求し、既定は検証だけ。個別本文・リンクはGit管理外の権限制限付きマニフェストに置き、送信状態をローカルSQLite台帳へ先に記録する。送信結果が不明な場合は自動再送しない。手順は[個別メール送信](tools/gmail_sender/README.md)を参照。専用OAuthクライアントを作成し、`sakuma@food-records.com`で`gmail.send`を認可済み。指定テストアドレスへ受取リンクなしの文章を1通API送信し、Gmail送信IDを確認した。2026-11-01に回答者3名へ個別メールを送信し、Gmail API受理と送信IDを確認。全25名の送付状態は照合シートへ記録し、21名LINE・3名メール・1名保留。

2026-11-01: リッチメニューの外部ブラウザー起動・再ログイン報告に対し、既存LIFFを先に起動する専用入口を実装。Node53件成功。ユーザーが本番公開を承認。公開結果は下記仕様を参照、LINE実機確認は要実施。[入口仕様](docs/LINE_SHOP_ENTRY_20261101.md)。

2026-11-01: リッチメニュー向けLIFF先行入口をsource `392a268`で本番公開（Pages run `41299100437` success）。公開主要6ファイル一致、Node53件成功。リッチメニュー設定差替・LINE実機でのログイン/往復確認は未実施。[公開記録](docs/LINE_SHOP_ENTRY_20261101.md#liff先行入口の修正公開結果)。

## 2026-11-11 Staff・CRMポイント（本番反映済み）

会員/付与ポイントの表示と変更、一時QR（会計/限定の排他選択）、CRM追加/減算・履歴を実装。0ptと未設定の区別、同時再送の冪等性、注文単位の重複取得防止とMobile全額返金時の実効額取消を含む。2026-11-11、ユーザー承認により本番反映済み。API `3d8e392`（対象7系統）、Members `f16e1f8`、Staff `978b2db` / Hosting `8a7848952bedd8ed`、Admin `4391bd6` / App Engine `staff-points-4391bd6`を配信。Cloud Run全8系統100%、Rules配信元一致、認証/CORS・実行設定・公開画面を照合した。Staffは`VITE_STAFF_POINTS=true`、`VITE_STAFF_TERMINAL_V2=false`。実Kiosk通信・LINE QR受取・実ポイント変更・実決済は未検証。

現行仕様は[Staffポイント](docs/STAFF_POINTS.md)。

2026-12-02: 公開記念券 `AGARUKE500` を2027年1月31日末まで延長。詳細は[ShopifyとLINE連携の現行仕様](docs/SHOPIFY_DIRECT_ENTRY.md)。

2026-12-15: 注文クーポンの併用許可と、カート特典欄の会員ポイント残高表示を実装。公開500円券と既存EC200円券の注文割引併用を本番保存・他条件不変を確認。新規交換券の発券も注文割引併用可へ変更。API `members-api-coupon-balance-588a2ba-r2`・backend `shopify-members-coupon-balance-588a2ba`へ各100%配信、公開テーマ191605014701の4ファイル読み戻し一致。Node57件、Go全package/Firestore Emulator、既存テスト会員の残高応答・未連携の非表示を確認。枚数の厳密制限は別対応。共通Task `task-9b87df2aa34444d5a4c58c01`。

2026-12-15: 支給のand_more.jpgを使い、トップの商品一覧直下と標準の商品一覧ページの商品グリッド下に「新商品も続々追加予定」の告知を実装。画像全体を保持する軽量WebP、日英表示、PC横並び/モバイル縦並び。source `ba74335`を公開テーマ191605014701へ反映し5ファイル読み戻し一致。公開HTMLの日英・各1件と表示位置、商品一覧PC表示とトップ393px幅の表示を確認済み。共通Task `task-49c7e2c1d4034fd4a7aa3915`。

## 2026-12-17 スマホ購入導線（公開状態は月別履歴を参照）
トップ画像を維持し、先頭CTAとセット写真・見出しをお試し3食商品へ接続。商品ページは現行DawnのProductInfo内で価格の後に他のセット数を表示する。3商品を改名してハンドルも変更した際はagaruke-set-choicesとagaruke-home-heroの参照を更新する。初回券表示はJPY・税込商品価格3,800円以上・在庫ありで500円を引いた例を表示。価格、クーポン、適用条件は変更しない。券の期間・条件変更時はagaruke-benefits.jsとagaruke-set-price.liquid、agaruke-purchase.jsの期限も同期する。

GA4は既存タグのイベント名で集計。ag_hero_tap、ag_photo_tap、ag_title_tap、ag_catalog_tapは順に先頭ボタン、セット写真・見出し、全商品一覧。ag_table_visibleは3食行が半分以上表示されたとき、ag_table_1/3/5は各価格行を押したとき、ag_bundle_1/3/5は詳細から他サイズへ進むとき（末尾は遷移先セット数）。ag_set_visibleはセット詳細の商品名が半分以上表示されたとき。表示はページ単位で各1回。到達はpagePathと既存view_itemも併用。標準イベントは追加しない。セッション手動広告コンテンツで投稿者を絞り、イベントの発生セッション数を比較。記録は同意・タグ読み込み・ブラウザの送信状況に依存。

12月17日追記。GA4の一括送信より先に画面遷移する場合があるため、計測同意済みの同一タブの対象リンクはsessionStorageにイベント名・遷移先パス・期限のみを記録し、30秒以内に遷移先で一度読み出す。受信イベントは遷移先のページに紐づく。到達しなかったタップの全数は取れない。新規タブや保存不可時は既存タグへその場で渡す。分析時はQAのキャンペーン qa_20261217 を除外する。

12月17日 表示調整。価格欄は「初回クーポン適用で」、狭い箇所は「クーポン適用で」。PCの先頭CTAに下線を表示。国内の商品合計10,000円以上で送料無料。単品は発送案内、3食は価格下、9食・15食は公開主商品セクションの既存文言で条件を案内。トップのセット表と商品間リンクはJPYの販売価格10,000円以上の選択肢に国内送料無料と表示。送料・割引の最終判定はShopify。
