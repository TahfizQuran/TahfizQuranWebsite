import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-emerald-50 p-6 text-center">
      <div className="max-w-xl bg-white p-10 rounded-2xl shadow-sm border border-emerald-100">
        <h1 className="text-3xl font-bold text-emerald-800 mb-3">
          Sistem Informasi Tahfidz Al-Qur&apos;an
        </h1>
        <p className="text-slate-600 mb-8">
          Portal manajemen hafalan santri (Ziyadah &amp; Muraja&apos;ah) untuk Admin/Ustadz dan Wali Santri.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link className="px-6 py-3 bg-emerald-700 text-white font-semibold rounded-xl hover:bg-emerald-800 transition" href="/login">
            Masuk ke Portal
          </Link>
        </div>
      </div>
    </main>
  );
}