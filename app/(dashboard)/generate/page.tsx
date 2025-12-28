"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Template = {
  id: string;
  name: string;
  description: string;
  category: string;
  preview_image_url: string;
  default_prompt: string;
  default_size: string;
  default_format: string;
};

export default function GeneratePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [prompt, setPrompt] = useState("");
  const [catchCopy, setCatchCopy] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    // テンプレートを取得
    fetch("/api/templates")
      .then((res) => res.json())
      .then((data) => setTemplates(data.templates || []))
      .catch(console.error);
  }, []);

  const categories = [
    { id: "all", name: "すべて" },
    { id: "facebook", name: "Facebook" },
    { id: "instagram", name: "Instagram" },
    { id: "banner", name: "バナー" },
  ];

  const filteredTemplates =
    activeCategory === "all"
      ? templates
      : templates.filter((t) => t.category === activeCategory);

  const handleTemplateSelect = (template: Template) => {
    setSelectedTemplate(template);
    setPrompt(template.default_prompt || "");
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          catchCopy,
          templateId: selectedTemplate?.id,
          size: selectedTemplate?.default_size,
          format: selectedTemplate?.default_format,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        router.push(`/history?highlight=${data.imageId}`);
      } else {
        const error = await response.json();
        alert(error.message || "画像生成に失敗しました");
      }
    } catch (error) {
      console.error(error);
      alert("画像生成に失敗しました");
    } finally {
      setIsGenerating(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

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
              <h1 className="text-white font-bold">画像生成</h1>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* 左カラム: テンプレート選択 */}
          <div>
            <h2 className="text-xl font-bold text-white mb-4">
              1. テンプレートを選択
            </h2>

            {/* カテゴリタブ */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors ${
                    activeCategory === category.id
                      ? "bg-blue-500 text-white"
                      : "bg-slate-800/50 text-slate-400 hover:text-white"
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>

            {/* テンプレートグリッド */}
            <div className="grid sm:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-2">
              {filteredTemplates.length === 0 ? (
                <div className="col-span-2 text-center py-12">
                  <p className="text-slate-400">
                    テンプレートを読み込み中...
                  </p>
                </div>
              ) : (
                filteredTemplates.map((template) => (
                  <button
                    key={template.id}
                    onClick={() => handleTemplateSelect(template)}
                    className={`relative bg-slate-800/30 backdrop-blur-xl rounded-xl overflow-hidden border transition-all text-left ${
                      selectedTemplate?.id === template.id
                        ? "border-blue-500 ring-2 ring-blue-500/20"
                        : "border-white/5 hover:border-white/20"
                    }`}
                  >
                    <div className="aspect-video bg-slate-700 relative">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <svg
                          className="w-8 h-8 text-slate-500"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                      </div>
                    </div>
                    <div className="p-3">
                      <h3 className="text-white font-medium text-sm">
                        {template.name}
                      </h3>
                      <p className="text-slate-400 text-xs mt-1 line-clamp-1">
                        {template.description}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="px-2 py-0.5 bg-slate-700/50 text-slate-400 text-xs rounded">
                          {template.default_size}
                        </span>
                        <span className="px-2 py-0.5 bg-slate-700/50 text-slate-400 text-xs rounded">
                          {template.default_format}
                        </span>
                      </div>
                    </div>
                    {selectedTemplate?.id === template.id && (
                      <div className="absolute top-2 right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                        <svg
                          className="w-4 h-4 text-white"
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
                      </div>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* 右カラム: プロンプト入力 */}
          <div>
            <h2 className="text-xl font-bold text-white mb-4">
              2. 画像の内容を入力
            </h2>

            <div className="bg-slate-800/30 backdrop-blur-xl rounded-2xl p-6 border border-white/5">
              {/* プロンプト */}
              <div className="mb-6">
                <label className="block text-white font-medium mb-2">
                  画像の説明（プロンプト）
                  <span className="text-red-400 ml-1">*</span>
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="例: 青空の下、笑顔の女性がコーヒーを飲んでいる。モダンなカフェの雰囲気。"
                  className="w-full h-32 px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-none"
                />
                <p className="text-slate-500 text-sm mt-2">
                  生成したい画像の内容を日本語で詳しく説明してください
                </p>
              </div>

              {/* キャッチコピー */}
              <div className="mb-6">
                <label className="block text-white font-medium mb-2">
                  キャッチコピー（任意）
                </label>
                <input
                  type="text"
                  value={catchCopy}
                  onChange={(e) => setCatchCopy(e.target.value)}
                  placeholder="例: 期間限定セール開催中！"
                  className="w-full px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
                <p className="text-slate-500 text-sm mt-2">
                  画像に含めたいテキストを入力してください
                </p>
              </div>

              {/* 選択中のテンプレート情報 */}
              {selectedTemplate && (
                <div className="mb-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <svg
                      className="w-5 h-5 text-blue-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span className="text-blue-400 font-medium text-sm">
                      選択中のテンプレート
                    </span>
                  </div>
                  <p className="text-white font-medium">
                    {selectedTemplate.name}
                  </p>
                  <p className="text-slate-400 text-sm">
                    サイズ: {selectedTemplate.default_size} / フォーマット:{" "}
                    {selectedTemplate.default_format}
                  </p>
                </div>
              )}

              {/* 生成ボタン */}
              <button
                onClick={handleGenerate}
                disabled={!prompt.trim() || isGenerating}
                className="w-full py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-bold text-lg shadow-xl shadow-blue-500/25 hover:shadow-blue-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none flex items-center justify-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                    生成中...
                  </>
                ) : (
                  <>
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
                        d="M13 10V3L4 14h7v7l9-11h-7z"
                      />
                    </svg>
                    画像を生成（1クレジット消費）
                  </>
                )}
              </button>

              <p className="text-center text-slate-500 text-sm mt-4">
                生成には数秒〜数十秒かかる場合があります
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

