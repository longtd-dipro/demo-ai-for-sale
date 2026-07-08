export default function RegistLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-3">
        <div
          className="h-9 w-9 animate-spin rounded-full border-2 border-gray-200 border-t-emerald-600"
          aria-hidden
        />
        <p className="text-sm text-gray-500">読み込み中...</p>
      </div>
    </div>
  );
}
