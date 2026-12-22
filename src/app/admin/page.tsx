"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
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
  Users,
} from "lucide-react";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [namaAdmin, setNamaAdmin] = useState("Admin Pusat");
  const [tanggalHariIni, setTanggalHariIni] = useState("");
  const [totalSantri, setTotalSantri] = useState(0);
  const [totalSetoran, setTotalSetoran] = useState(0);
  const [totalHalaqah, setTotalHalaqah] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const now = new Date();
    setTanggalHariIni(
      now.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    );

    async function loadDashboard() {
      setLoading(true);
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          router.replace("/login");
          return;
        }

        const { data: me } = await supabase
          .from("profiles")
          .select("nama_lengkap")
          .eq("id", user.id)
          .single();

        if (me?.nama_lengkap) setNamaAdmin(me.nama_lengkap);

        const [santriRes, setoranRes, halaqahRes] = await Promise.all([
          supabase.from("santri").select("id", { count: "exact", head: true }),
          supabase.from("setoran").select("id", { count: "exact", head: true }),
          supabase.from("halaqah").select("id", { count: "exact", head: true }),
        ]);

        setTotalSantri(santriRes.count || 0);
        setTotalSetoran(setoranRes.count || 0);
        setTotalHalaqah(halaqahRes.count || 0);
      } catch (err) {
        console.error("Gagal memuat beranda admin:", err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  return (
    <div className="min-h-screen bg-[#f4f7f6] pb-24">
      {/* Header Hijau */}
      <header className="sticky top-0 z-20 flex items-center justify-between bg-[#15803d] px-4 py-3 text-white shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
            <User className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight">Panel Asatidz</h1>
            <p className="text-xs text-green-100">{namaAdmin}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          title="Keluar"
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 hover:bg-white/25"
        >
          <LogOut className="h-5 w-5 text-white" />
        </button>
      </header>

      <main className="mx-auto max-w-md space-y-5 px-4 pt-5">
        {/* Kartu Sapaan Ahlan wa Sahlan + Tanggal + Ringkasan Statistik */}
        <section className="rounded-2xl bg-gradient-to-br from-[#166534] via-[#15803d] to-[#22c55e] p-5 text-white shadow-md">
          <p className="text-xs font-medium text-green-100">
            Ahlan wa Sahlan,
          </p>
          <h2 className="mt-0.5 text-xl font-extrabold leading-snug">
            {namaAdmin}
          </h2>
          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-green-100">
            <Calendar className="h-3.5 w-3.5" />
            <span>{tanggalHariIni}</span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/20 pt-4 text-center">
            <div className="rounded-xl bg-white/15 px-2 py-2.5">
              <p className="text-xl font-extrabold">
                {loading ? "-" : totalSantri}
              </p>
              <p className="mt-0.5 text-[10px] text-green-100">Santri</p>
            </div>
            <div className="rounded-xl bg-white/15 px-2 py-2.5">
              <p className="text-xl font-extrabold">
                {loading ? "-" : totalSetoran}
              </p>
              <p className="mt-0.5 text-[10px] text-green-100">Setoran</p>
            </div>
            <div className="rounded-xl bg-white/15 px-2 py-2.5">
              <p className="text-xl font-extrabold">
                {loading ? "-" : totalHalaqah}
              </p>
              <p className="mt-0.5 text-[10px] text-green-100">Halaqah</p>
            </div>
          </div>
        </section>

        {/* Menu Utama */}
        <section>
          <h2 className="mb-2.5 text-xs font-bold tracking-wider text-slate-500">
            MENU UTAMA
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/admin/setoran"
              className="flex flex-col items-center justify-center rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100 transition hover:bg-emerald-50/40"
            >
              <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <FileEdit className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold text-slate-700">
                Input Setoran
              </span>
            </Link>

            <Link
              href="/admin/santri"
              className="flex flex-col items-center justify-center rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100 transition hover:bg-emerald-50/40"
            >
              <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-teal-50 text-teal-600">
                <Users className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold text-slate-700">
                Data Santri
              </span>
            </Link>

            <Link
              href="/admin/kelas"
              className="flex flex-col items-center justify-center rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100 transition hover:bg-emerald-50/40"
            >
              <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-cyan-50 text-cyan-600">
                <LayoutGrid className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold text-slate-700">
                Jadwal Halaqah
              </span>
            </Link>

            <Link
              href="/admin/riwayat"
              className="flex flex-col items-center justify-center rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100 transition hover:bg-emerald-50/40"
            >
              <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-green-50 text-green-600">
                <History className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold text-slate-700">
                Riwayat Setoran
              </span>
            </Link>
          </div>
        </section>

        {/* Menu Ekstra */}
        <section>
          <h2 className="mb-2.5 text-xs font-bold tracking-wider text-slate-500">
            MENU EKSTRA
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/admin/asatidz"
              className="flex flex-col items-center justify-center rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100 transition hover:bg-emerald-50/40"
            >
              <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                <User className="h-5 w-5" />
              </div>
              <span className="text-center text-xs font-bold text-slate-700">
                Asatidz / Admin
              </span>
            </Link>

            <Link
              href="/admin/lembaga"
              className="flex flex-col items-center justify-center rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100 transition hover:bg-emerald-50/40"
            >
              <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-700">
                <Settings className="h-5 w-5" />
              </div>
              <span className="text-center text-xs font-bold text-slate-700">
                Pengaturan
              </span>
            </Link>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-3">
            <Link
              href="/admin/laporan"
              className="flex flex-col items-center justify-center rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-100 transition hover:bg-emerald-50/40"
            >
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                <ClipboardList className="h-5 w-5" />
              </div>
              <span className="text-center text-[11px] font-bold text-slate-700">
                Tasmi&apos; &amp; Evaluasi
              </span>
            </Link>

            <Link
              href="/admin/pelanggaran"
              className="flex flex-col items-center justify-center rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-100 transition hover:bg-rose-50/40"
            >
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <span className="text-center text-[11px] font-bold text-slate-700">
                Catatan Privat
              </span>
            </Link>

            <Link
              href="/admin/info"
              className="flex flex-col items-center justify-center rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-100 transition hover:bg-sky-50/40"
            >
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-sky-50 text-sky-600">
                <Megaphone className="h-5 w-5" />
              </div>
              <span className="text-center text-[11px] font-bold text-slate-700">
                Info &amp; Parenting
              </span>
            </Link>
          </div>

          <Link
            href="/admin/ekspor"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-100 transition hover:bg-emerald-50/40"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <span className="text-xs font-bold text-slate-700">
              Ekspor Rekap ke Excel (.CSV)
            </span>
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