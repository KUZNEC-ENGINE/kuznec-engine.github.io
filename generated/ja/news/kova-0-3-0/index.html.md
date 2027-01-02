<!-- servakov: ea02152832c52be8f9eb609e87ad77daf7d1d96a2c927948fe5fe93f6b72b073 -->
---
title: Kova 0.3.0がWindowsとブラウザに対応 — KUZNEC
description: Kovaコンパイラがx86-64とARM64のWindowsで動作し、実行ファイルやDLLを生成できるようになりました。
tag: 言語
published: 2026年12月27日
iso: 2026-12-27
prevurl: /ja/news/kova-0-2-0/
prevtitle: Kova 0.2.0でコンパイラのセルフホストを実現
nexturl: /ja/news/kova-0-3-1/
nexttitle: Kova 0.3.1でリリースビルドの失敗を修正
---
{article}
# Kova 0.3.0がWindowsとブラウザに対応

![Kova 0.3.0のWindowsとWebへの対応](/kova-0-3-0.webp)

Kovaコンパイラがx86-64とARM64のWindowsで動作し、実行ファイルやDLLを生成できるようになりました。Kovaだけで書いたプロジェクトなら配布パッケージだけでビルドできます。LinuxやmacOSからWindows向けのビルドも可能です。

## Web向けのパッケージ

ターゲットを`browser-wasm`にすると、`kova run`はローカルサーバーを起動し、`kova test`はブラウザでテストを実行します。個別の関数を公開したいときは`export js fn`を使います。TypeScriptの型宣言が付いたJavaScriptモジュールが生成されます。

## 編集後の待ち時間を短縮

Linuxで自動生成した50 000行のコードを使ったテストでは、関数を一つ変更してからの再ビルドが52 msから22 msに短縮されました。同じGitリポジトリの作業ツリー間でコンパイル済みコードも共有されるため、複数のブランチを試す時間を節約できます。

## Windows向けビルドに必要なもの

Kovaだけで書いたアプリを別のアーキテクチャ向けにビルドするには、ターゲットを指定するだけです。Windows向けのコマンドは次の2つです。

```sh
kova build --target=windows-x86_64
kova build --target=windows-arm64
```

Cのコードを使う場合やDLLを生成する場合は、llvm-mingwのUCRT版も必要です。生成したDLLはどのCコンパイラからでも使えます。[空の郵便屋さん](/ja/news/sdl/)ではKovaがSDL3のヘッダーを読み込むため、この違いが重要でした。

## ブラウザで使う2つの方法

ページ全体をKovaで作る方法があります。`std::browser`モジュールで要素を変更したり、イベントを受け取ったり、サーバーと通信したりできます。もう一つは既存のページに計算処理だけを組み込む方法です。例えば、エディターのUIをJavaScriptで書いたまま、シーンファイルの解析をWebAssemblyモジュールに任せられます。

逆にKovaからは、`import js`でパッケージ内の`js.js`に実装した関数を呼び出せます。`io`を受け取る関数はJavaScript側でPromiseを返します。Cのコードを含むブラウザ向けビルドにはEmscriptenが必要です。

## 100万行で試すと

![100万行のコードを編集した後と新しい作業ツリーでのビルド時間](/figures/k03-ja.svg)

100万行のコードで1か所を変更した後の再ビルドは、889 msから143 msに短縮されました。開発用のクリーンビルドには今も6.2秒かかります。前者は編集を繰り返すときの待ち時間、後者は最初からビルドするときの時間です。開発チームは、クリーンビルドでのメモリ使用量の増加と、大規模プロジェクトでのディスクキャッシュの拡大も報告しています。

[Kovaの変更履歴](https://kovalang.org/changelog/#v0.3.0) · [Kova 0.3.0](https://github.com/kovalang-org/kova/releases/tag/v0.3.0)
{/article}
