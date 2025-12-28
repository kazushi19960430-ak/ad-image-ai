"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type PlanType = "subscription" | "credits_10" | "credits_50";

export default function PricingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState<PlanType | null>(null);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!session) {
    router.push("/login");
    return null;
  }

  const handlePurchase = async (productType: PlanType) => {
    setLoading(productType);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productType }),
      });

      const data = await response.json();

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        alert(data.error || "エラーが発生しました");
      }
    } catch (error) {
      console.error(error);
      alert("エラーが発生しました");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950">
      {/* ナビゲーション */}
      <nav className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link
                href="/dashboard"
                className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
                戻る
              </Link>
              <div className="h-6 w-px bg-white/10"></div>
              <h1 className="text-white font-bold">クレジット購入</h1>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-4">
            プランを選択
          </h2>
          <p className="text-slate-400">
            必要に応じてクレジットを購入してください
          </p>
        </div>

        {/* サブスクリプションプラン */}
        <div className="mb-12">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <span className="px-2 py-1 bg-gradient-to-r from-blue-500 to-purple-600 rounded text-sm">
              おすすめ
            </span>
            月額プラン
          </h3>

          <div className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 backdrop-blur-xl rounded-2xl p-8 border border-blue-500/30">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div>
                <h4 className="text-2xl font-bold text-white mb-2">
                  プロプラン
                </h4>
                <p className="text-slate-400 mb-4">
                  毎月50クレジットが自動付与されます
                </p>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-slate-300">
                    <svg
                      className="w-5 h-5 text-emerald-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    50クレジット/月
                  </li>
                  <li className="flex items-center gap-2 text-slate-300">
                    <svg
                      className="w-5 h-5 text-emerald-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    全機能利用可能
                  </li>
                  <li className="flex items-center gap-2 text-slate-300">
                    <svg
                      className="w-5 h-5 text-emerald-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    いつでもキャンセル可能
                  </li>
                </ul>
              </div>
              <div className="text-center md:text-right">
                <div className="text-4xl font-bold text-white mb-2">
                  ¥980
                  <span className="text-lg font-normal text-slate-400">
                    /月
                  </span>
                </div>
                <p className="text-slate-500 text-sm mb-4">
                  1クレジットあたり約¥20
                </p>
                <button
                  onClick={() => handlePurchase("subscription")}
                  disabled={loading !== null}
                  className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-bold hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {loading === "subscription" ? (
                    <span className="flex items-center gap-2">
                      <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                      処理中...
                    </span>
                  ) : (
                    "プロプランを始める"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 都度購入プラン */}
        <div>
          <h3 className="text-xl font-bold text-white mb-6">
            都度購入プラン
          </h3>

          <div className="grid md:grid-cols-2 gap-6">
            {/* 10クレジット */}
            <div className="bg-slate-800/30 backdrop-blur-xl rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-colors">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="text-xl font-bold text-white">10クレジット</h4>
                  <p className="text-slate-400 text-sm">お試しに最適</p>
                </div>
                <div className="w-12 h-12 bg-slate-700 rounded-xl flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-yellow-400"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.31-8.86c-1.77-.45-2.34-.94-2.34-1.67 0-.84.79-1.43 2.1-1.43 1.38 0 1.9.66 1.94 1.64h1.71c-.05-1.34-.87-2.57-2.49-2.97V5H10.9v1.69c-1.51.32-2.72 1.3-2.72 2.81 0 1.79 1.49 2.69 3.66 3.21 1.95.46 2.34 1.15 2.34 1.87 0 .53-.39 1.39-2.1 1.39-1.6 0-2.23-.72-2.32-1.64H8.04c.1 1.7 1.36 2.66 2.86 2.97V19h2.34v-1.67c1.52-.29 2.72-1.16 2.73-2.77-.01-2.2-1.9-2.96-3.66-3.42z" />
                  </svg>
                </div>
              </div>
              <div className="mb-4">
                <span className="text-3xl font-bold text-white">¥500</span>
                <span className="text-slate-400 text-sm ml-2">
                  (¥50/クレジット)
                </span>
              </div>
              <button
                onClick={() => handlePurchase("credits_10")}
                disabled={loading !== null}
                className="w-full py-3 border border-white/20 text-white rounded-xl font-medium hover:bg-white/5 transition-colors disabled:opacity-50"
              >
                {loading === "credits_10" ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                    処理中...
                  </span>
                ) : (
                  "購入する"
                )}
              </button>
            </div>

            {/* 50クレジット */}
            <div className="bg-slate-800/30 backdrop-blur-xl rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-colors">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="text-xl font-bold text-white">50クレジット</h4>
                  <p className="text-emerald-400 text-sm">20%お得！</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-white"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.31-8.86c-1.77-.45-2.34-.94-2.34-1.67 0-.84.79-1.43 2.1-1.43 1.38 0 1.9.66 1.94 1.64h1.71c-.05-1.34-.87-2.57-2.49-2.97V5H10.9v1.69c-1.51.32-2.72 1.3-2.72 2.81 0 1.79 1.49 2.69 3.66 3.21 1.95.46 2.34 1.15 2.34 1.87 0 .53-.39 1.39-2.1 1.39-1.6 0-2.23-.72-2.32-1.64H8.04c.1 1.7 1.36 2.66 2.86 2.97V19h2.34v-1.67c1.52-.29 2.72-1.16 2.73-2.77-.01-2.2-1.9-2.96-3.66-3.42z" />
                  </svg>
                </div>
              </div>
              <div className="mb-4">
                <span className="text-3xl font-bold text-white">¥2,000</span>
                <span className="text-slate-400 text-sm ml-2">
                  (¥40/クレジット)
                </span>
              </div>
              <button
                onClick={() => handlePurchase("credits_50")}
                disabled={loading !== null}
                className="w-full py-3 border border-white/20 text-white rounded-xl font-medium hover:bg-white/5 transition-colors disabled:opacity-50"
              >
                {loading === "credits_50" ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                    処理中...
                  </span>
                ) : (
                  "購入する"
                )}
              </button>
            </div>
          </div>
        </div>

        {/* 注意事項 */}
        <div className="mt-12 p-6 bg-slate-800/20 rounded-xl border border-white/5">
          <h4 className="text-white font-medium mb-3">ご利用にあたって</h4>
          <ul className="text-slate-400 text-sm space-y-2">
            <li>• 1回の画像生成で1クレジットを消費します</li>
            <li>• 購入したクレジットに有効期限はありません</li>
            <li>• サブスクリプションはいつでもキャンセル可能です</li>
            <li>• 決済はPolarを通じて安全に処理されます</li>
          </ul>
        </div>
      </main>
    </div>
  );
}

