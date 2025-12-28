"use client";

import { useState } from "react";

type ImageModalProps = {
  isOpen: boolean;
  onClose: () => void;
  image: {
    id: string;
    prompt: string;
    catch_copy?: string;
    image_url: string;
    image_size?: string;
    image_format?: string;
    platform_type?: string;
    created_at: string;
  } | null;
  onDelete?: (imageId: string) => Promise<void>;
};

export function ImageModal({ isOpen, onClose, image, onDelete }: ImageModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!isOpen || !image) return null;

  const handleDownload = async () => {
    try {
      // サーバー経由でダウンロード（CORS回避）
      const response = await fetch(`/api/images/${image.id}/download`);
      if (!response.ok) {
        throw new Error("Download failed");
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ad-image-${image.id}.${image.image_format?.toLowerCase() || "png"}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed:", error);
      alert("ダウンロードに失敗しました");
    }
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    setIsDeleting(true);
    try {
      await onDelete(image.id);
      onClose();
    } catch (error) {
      console.error("Delete failed:", error);
      alert("削除に失敗しました");
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* オーバーレイ */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* モーダル */}
      <div className="relative bg-slate-900 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden border border-white/10 shadow-2xl">
        {/* ヘッダー */}
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <h3 className="text-white font-bold">画像詳細</h3>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* コンテンツ */}
        <div className="p-4 overflow-y-auto max-h-[calc(90vh-140px)]">
          <div className="grid md:grid-cols-2 gap-6">
            {/* 画像 */}
            <div className="bg-slate-800 rounded-xl overflow-hidden">
              <img
                src={image.image_url}
                alt={image.prompt}
                className="w-full h-auto"
              />
            </div>

            {/* 情報 */}
            <div className="space-y-4">
              <div>
                <label className="text-slate-400 text-sm">プロンプト</label>
                <p className="text-white mt-1">{image.prompt}</p>
              </div>

              {image.catch_copy && (
                <div>
                  <label className="text-slate-400 text-sm">キャッチコピー</label>
                  <p className="text-blue-400 mt-1">「{image.catch_copy}」</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                {image.image_size && (
                  <div>
                    <label className="text-slate-400 text-sm">サイズ</label>
                    <p className="text-white mt-1">{image.image_size}</p>
                  </div>
                )}
                {image.image_format && (
                  <div>
                    <label className="text-slate-400 text-sm">フォーマット</label>
                    <p className="text-white mt-1">{image.image_format}</p>
                  </div>
                )}
                {image.platform_type && (
                  <div>
                    <label className="text-slate-400 text-sm">プラットフォーム</label>
                    <p className="text-white mt-1 capitalize">{image.platform_type}</p>
                  </div>
                )}
                <div>
                  <label className="text-slate-400 text-sm">作成日</label>
                  <p className="text-white mt-1">
                    {new Date(image.created_at).toLocaleDateString("ja-JP", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* フッター */}
        <div className="flex items-center justify-between p-4 border-t border-white/10 bg-slate-900/50">
          {/* 削除ボタン */}
          {onDelete && (
            <div>
              {showDeleteConfirm ? (
                <div className="flex items-center gap-2">
                  <span className="text-red-400 text-sm">本当に削除しますか？</span>
                  <button
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="px-3 py-1.5 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-colors disabled:opacity-50"
                  >
                    {isDeleting ? "削除中..." : "削除"}
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="px-3 py-1.5 bg-slate-700 text-white rounded-lg text-sm font-medium hover:bg-slate-600 transition-colors"
                  >
                    キャンセル
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="flex items-center gap-2 px-4 py-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                  削除
                </button>
              )}
            </div>
          )}

          {/* ダウンロードボタン */}
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-medium hover:opacity-90 transition-opacity"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            ダウンロード
          </button>
        </div>
      </div>
    </div>
  );
}

