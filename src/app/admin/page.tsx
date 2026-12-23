"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  Award,
  BookOpen,
  Calendar,
  ClipboardList,
  FileEdit,
  FileSpreadsheet,
  History,
  Home,
  LayoutGrid,
  LogOut,
  Megaphone,
  Settings,
  ShieldAlert,
  User,
  UserCog,
  Users,
} from "lucide-react";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [namaLembaga, setNamaLembaga] = useState("Rumah Tahfidz");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [namaAdmin, setNamaAdmin] = useState("Admin");
  const [tanggalHariIni, setTanggalHariIni] = useState("");
  const [stats, setStats] = useState({
    santri: 0,
    setoran: 0,
    halaqah: 0,
  });

  useEffect(() => {
    // Hitung tanggal di dalam useEffect agar aman saat prerender Next.js 16
    const now = new Date();
    const formattedDate = now.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    setTanggalHariIni(formattedDate);

    async function loadDashboard() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      // 1. Ambil nama admin yang sedang login
      const { data: profile } = await supabase
        .from("profiles")
        .select("nama_lengkap")
        .eq("id", user.id)
        .single();

      if (profile?.nama_lengkap) {
        setNamaAdmin(profile.nama_lengkap);
      }

      // 2. Ambil nama & logo lembaga dari /admin/lembaga
      const { data: lembagaData } = await supabase
        .from("lembaga")
        .select("nama_lembaga, logo_url")
        .limit(1)
        .single();

      if (lembagaData?.nama_lembaga) {
        setNamaLembaga(lembagaData.nama_lembaga);
      }
      if (lembagaData?.logo_url) {
        setLogoUrl(lembagaData.logo_url);
      }

      // 3. Ambil ringkasan jumlah Santri, Setoran, dan Halaqah
      const [santriRes, setoranRes, halaqahRes] = await Promise.all([
        supabase.from("santri").select("*", { count: "exact", head: true }),
        supabase.from("setoran").select("*", { count: "exact", head: true }),
        supabase.from("halaqah").select("*", { count: "exact", head: true }),
      ]);

      setStats({
        santri: santriRes.count || 0,
        setoran: setoranRes.count || 0,
        halaqah: halaqahRes.count || 0,
      });
    }

    loadDashboard();
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  return (
    <div className="min-h-screen bg-[#f4f7f6] pb-24">
      {/* Header Atas (Opsi B: Fokus Nama Lembaga + Logo) */}
      <header className="sticky top-0 z-20 flex items-center justify-between bg-[#15803d] px-4 py-3 text-white shadow-sm">
        <div className="flex items-center gap-3">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={namaLembaga}
              className="h-9 w-9 shrink-0 rounded-full bg-white object-cover p-0.5 shadow-sm"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15">
              <User className="h-5 w-5" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold leading-tight">
              {namaLembaga}
            </h1>
            <p className="text-xs text-green-100">Panel Asatidz</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          title="Keluar"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15 transition hover:bg-white/25"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </header>

      <main className="mx-auto max-w-md space-y-5 px-4 pt-5">
        {/* Kartu Hijau Sapaan (Opsi B: Personal Nama Admin) */}
        <section className="rounded-2xl bg-gradient-to-br from-[#15803d] to-[#16a34a] p-5 text-white shadow-md">
          <div className="mb-4">
            <p className="text-xs text-green-100">Ahlan wa Sahlan,</p>
            <h2 className="mt-0.5 text-xl font-bold leading-tight">
              {namaAdmin}
            </h2>
            {tanggalHariIni && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-green-100">
                <Calendar className="h-3.5 w-3.5" />
                {tanggalHariIni}
              </p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-white/15 px-2 py-3 text-center backdrop-blur-sm">
              <p className="text-xl font-bold">{stats.santri}</p>
              <p className="mt-0.5 text-[11px] text-green-50">Santri</p>
            </div>
            <div className="rounded-xl bg-white/15 px-2 py-3 text-center backdrop-blur-sm">
              <p className="text-xl font-bold">{stats.setoran}</p>
              <p className="mt-0.5 text-[11px] text-green-50">Setoran</p>
            </div>
            <div className="rounded-xl bg-white/15 px-2 py-3 text-center backdrop-blur-sm">
              <p className="text-xl font-bold">{stats.halaqah}</p>
              <p className="mt-0.5 text-[11px] text-green-50">Halaqah</p>
            </div>
          </div>
        </section>

        {/* Menu Utama */}
        <section className="space-y-3">
          <h3 className="px-1 text-xs font-bold tracking-wider text-slate-500">
            MENU UTAMA
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/admin/setoran"
              className="flex flex-col items-center gap-2 rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-slate-100 transition hover:shadow-md"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <BookOpen className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold text-slate-800">
                Input Setoran
              </span>
            </Link>

            <Link
              href="/admin/santri"
              className="flex flex-col items-center gap-2 rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-slate-100 transition hover:shadow-md"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-teal-50 text-teal-600">
                <Users className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold text-slate-800">
                Data Santri
              </span>
            </Link>

            <Link
              href="/admin/kelas"
              className="flex flex-col items-center gap-2 rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-slate-100 transition hover:shadow-md"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-50 text-sky-600">
                <LayoutGrid className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold text-slate-800">
                Jadwal Halaqah
              </span>
            </Link>

            <Link
              href="/admin/riwayat"
              className="flex flex-col items-center gap-2 rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-slate-100 transition hover:shadow-md"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                <History className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold text-slate-800">
                Riwayat Setoran
              </span>
            </Link>
          </div>
        </section>

        {/* Menu Ekstra */}
        <section className="space-y-3">
          <h3 className="px-1 text-xs font-bold tracking-wider text-slate-500">
            MENU EKSTRA
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/admin/asatidz"
              className="flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-100 transition hover:shadow-md"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                <UserCog className="h-4 w-4" />
              </div>
              <span className="text-xs font-bold text-slate-800">
                Asatidz / Admin
              </span>
            </Link>

            <Link
              href="/admin/lembaga"
              className="flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-100 transition hover:shadow-md"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                <Settings className="h-4 w-4" />
              </div>
              <span className="text-xs font-bold text-slate-800">
                Pengaturan
              </span>
            </Link>

            <Link
              href="/admin/laporan"
              className="flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-100 transition hover:shadow-md"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <ClipboardList className="h-4 w-4" />
              </div>
              <span className="text-xs font-bold text-slate-800">
                Tasmi&apos; &amp; Evaluasi
              </span>
            </Link>

            <Link
              href="/admin/pelanggaran"
              className="flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-100 transition hover:shadow-md"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                <ShieldAlert className="h-4 w-4" />
              </div>
              <span className="text-xs font-bold text-slate-800">
                Catatan Privat
              </span>
            </Link>

            <Link
              href="/admin/info"
              className="flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-100 transition hover:shadow-md"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-50 text-sky-600">
                <Megaphone className="h-4 w-4" />
              </div>
              <span className="text-xs font-bold text-slate-800">
                Info &amp; Parenting
              </span>
            </Link>

            <Link
              href="/admin/piagam"
              className="flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-100 transition hover:shadow-md"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                <Award className="h-4 w-4" />
              </div>
              <span className="text-xs font-bold text-slate-800">
                Sertifikat
              </span>
            </Link>
          </div>

          <Link
            href="/admin/ekspor"
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 py-3.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Ekspor Rekap ke Excel (.CSV)
          </Link>
        </section>
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed right-0 bottom-0 left-0 z-30 border-t border-slate-200 bg-white shadow-[0_-2px_10px_rgba(0,0,0,0.04)]">
        <div className="mx-auto grid max-w-md grid-cols-5">
          <Link
            href="/admin"
            className="flex flex-col items-center justify-center py-2.5 text-[#15803d]"
          >
            <Home className="h-5 w-5" />
            <span className="mt-1 text-[10px] font-bold">Beranda</span>
          </Link>
          <Link
            href="/admin/setoran"
            className="flex flex-col items-center justify-center py-2.5 text-slate-400 hover:text-[#15803d]"
          >
            <FileEdit className="h-5 w-5" />
            <span className="mt-1 text-[10px] font-medium">Input Setoran</span>
          </Link>
          <Link
            href="/admin/santri"
            className="flex flex-col items-center justify-center py-2.5 text-slate-400 hover:text-[#15803d]"
          >
            <Users className="h-5 w-5" />
            <span className="mt-1 text-[10px] font-medium">Data Santri</span>
          </Link>
          <Link
            href="/admin/kelas"
            className="flex flex-col items-center justify-center py-2.5 text-slate-400 hover:text-[#15803d]"
          >
            <LayoutGrid className="h-5 w-5" />
            <span className="mt-1 text-[10px] font-medium">Data Kelas</span>
          </Link>
          <Link
            href="/admin/riwayat"
            className="flex flex-col items-center justify-center py-2.5 text-slate-400 hover:text-[#15803d]"
          >
            <History className="h-5 w-5" />
            <span className="mt-1 text-[10px] font-medium">Riwayat</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}