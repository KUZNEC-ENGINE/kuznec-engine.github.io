<!-- servakov: e16070f2d45192069d9c206e5ea55adc90b94256adfcfbea2c558fb0a3fae540 -->
---
title: Kova 0.3.1でリリースビルドの失敗を修正 — KUZNEC
description: 開発時には正常に動くプロジェクトが、リリースビルドでInvalidGraphエラーになる問題を修正しました。
tag: 言語
published: 2026年12月27日
iso: 2026-12-27
prevurl: /ja/news/kova-0-3-0/
prevtitle: Kova 0.3.0がWindowsとブラウザに対応
nexturl: /ja/news/sdl/
nexttitle: KUZNECにSDL3を採用
---
{article}
# Kova 0.3.1でリリースビルドの失敗を修正

![Kova 0.3.1による最適化処理の修正](/kova-0-3-1.webp)

チェックを通過し、開発環境で正常に動作するプロジェクトでも、`--release`を付けてビルドすると`InvalidGraph`で停止することがありました。開発チームはKova 0.3.0の公開当日に、この問題を修正したバージョンをリリースしました。

## どんな条件で起きたのか

ループ内で`Map`や`Set`にアクセスし、ループに入るかどうかが、それより前の条件分岐で設定された真偽値で決まる場合に発生しました。この組み合わせで、0.2.0と0.3.0のコンパイラが停止することがありました。

コンパイルに成功したプログラムには、この不具合の影響はありません。ビルドが失敗した場合は、コンパイラを更新すればループを書き換えずに再試行できます。

## コードで見る例

エディターが現在のレイヤーでオブジェクトを探す場面を考えます。見つからなければ、識別子のテーブルと照合しながらほかのレイヤーを調べます。該当する部分を単純化すると、次のようになります。

```kova
if !found {
    for id in ids {
        total += counts.get(id) ?? 0
    }
}
```

この処理の前に、別の条件分岐で`found`の値が変更されています。`counts.get(id)`に該当する値がなければ、代わりにゼロを加えます。この検索自体は正しい処理です。問題は、最適化の際に複数の分岐とループをまとめて処理するときに発生しました。

![修正前後で同じループをリリースビルドした結果](/figures/k031-ja.svg)

## この不具合の見分け方

`InvalidGraph`の代わりに`a value used before the rebuild bound it`と表示されることもありました。リリースビルドだけで発生する場合は、次の4つのコマンドで原因を切り分けられます。

```sh
kova version
kova check
kova build
kova build --release
```

最初の3つでツールのバージョンを記録し、型をチェックして、開発用の実行ファイルを生成します。最後のコマンドで最適化を有効にします。同じリビジョンのソースで結果を比較してください。

## 同じ日に2回のリリース

0.3.0ではWindowsとWebAssemblyに対応しました。GitHubでの公開からわずか46分後に、この問題だけを修正した0.3.1がリリースされました。0.2.0から移行する場合は、[0.3.0の変更点](/ja/news/kova-0-3-0/)も確認してください。

[Kovaの変更履歴](https://kovalang.org/changelog/#v0.3.1) · [Kova 0.3.1](https://github.com/kovalang-org/kova/releases/tag/v0.3.1)
{/article}
