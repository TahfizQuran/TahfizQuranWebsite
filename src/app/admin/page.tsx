"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import {
  User,
  LogOut,
  Calendar,
  PieChart,
  Users,
  GraduationCap,
  BookOpen,
  CheckCircle2,
  Settings,
  Home,
  FileEdit,
  LayoutGrid,
  History,
  Grid,
} from "lucide-react";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface Stats {
  asatidz: number;
  santri: number;
  kelas: number;
  laporan: number;
}

export default function AdminBerandaPage() {
  const router = useRouter();
  const [namaAdmin, setNamaAdmin] = useState("Admin Pusat");
  const [namaLembaga, setNamaLembaga] = useState("LEMBAGA PENDIDIKAN AL-QURAN");
  const [tanggalHariIni, setTanggalHariIni] = useState("");
  const [stats, setStats] = useState<Stats>({
    asatidz: 0,
    santri: 0,
    kelas: 0,
    laporan: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Set tanggal di client-side agar bebas hydration error
    const now = new Date();
    const formatted = now.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    setTanggalHariIni(formatted);

    async function loadDashboard() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          router.replace("/login");
          return;
        }

        // Ambil profil admin
        const { data: profile } = await supabase
          .from("profiles")
          .select("nama_lengkap, role")
          .eq("id", user.id)
          .single();

        if (profile?.nama_lengkap) {
          setNamaAdmin(profile.nama_lengkap);
        }

        // Ambil nama lembaga (opsional jika tabel profil_lembaga ada)
        const { data: lembaga } = await supabase
          .from("profil_lembaga")
          .select("nama_lembaga")
          .limit(1)
          .maybeSingle();

        if (lembaga?.nama_lembaga) {
          setNamaLembaga(lembaga.nama_lembaga.toUpperCase());
        }

        // Hitung statistik secara paralel
        const [resAsatidz, resSantri, resKelas, resLaporan] = await Promise.all(
          [
            supabase
              .from("profiles")
              .select("*", { count: "exact", head: true }),
            supabase.from("santri").select("*", { count: "exact", head: true }),
            supabase
              .from("halaqah")
              .select("*", { count: "exact", head: true }),
            supabase
              .from("setoran")
              .select("*", { count: "exact", head: true }),
          ]
        );

        setStats({
          asatidz: resAsatidz.count ?? 0,
          santri: resSantri.count ?? 0,
          kelas: resKelas.count ?? 0,
          laporan: resLaporan.count ?? 0,
        });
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
      {/* Header Hijau Atas */}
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
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 transition hover:bg-white/25"
        >
          <LogOut className="h-5 w-5 text-white" />
        </button>
      </header>

      <main className="mx-auto max-w-md space-y-6 px-4 pt-5">
        {/* Kartu Sapaan Hijau */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#166534] via-[#15803d] to-[#22c55e] p-6 text-white shadow-md">
          {/* Dekorasi latar tipis */}
          <div className="pointer-events-none absolute -right-4 -bottom-6 text-8xl font-bold text-white/10 select-none">
            ☪
          </div>
          <p className="text-xs font-semibold tracking-wider text-green-100">
            {namaLembaga}
          </p>
          <h2 className="mt-2 text-2xl font-extrabold leading-snug">
            Ahlan, {namaAdmin}
          </h2>
          <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white/20 px-3.5 py-2 text-xs font-medium backdrop-blur-sm">
            <Calendar className="h-4 w-4 text-white" />
            <span>{tanggalHariIni || "Memuat tanggal..."}</span>
          </div>
        </section>

        {/* Statistik Data */}
        <section>
          <div className="mb-3 flex items-center gap-2">
            <PieChart className="h-4 w-4 text-emerald-600" />
            <h3 className="text-xs font-bold tracking-wider text-slate-600">
              STATISTIK DATA
            </h3>
          </div>

          <div className="grid grid-cols-4 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
            <div className="flex flex-col items-center justify-center border-r border-slate-100 px-2 py-4">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                <Users className="h-4 w-4" />
              </div>
              <span className="text-lg font-extrabold text-slate-800">
                {loading ? "-" : stats.asatidz}
              </span>
              <span className="mt-0.5 text-[10px] font-semibold tracking-wide text-slate-400">
                ASATIDZ
              </span>
            </div>

            <div className="flex flex-col items-center justify-center border-r border-slate-100 px-2 py-4">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <GraduationCap className="h-4 w-4" />
              </div>
              <span className="text-lg font-extrabold text-slate-800">
                {loading ? "-" : stats.santri}
              </span>
              <span className="mt-0.5 text-[10px] font-semibold tracking-wide text-slate-400">
                SANTRI
              </span>
            </div>

            <div className="flex flex-col items-center justify-center border-r border-slate-100 px-2 py-4">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-teal-50 text-teal-600">
                <BookOpen className="h-4 w-4" />
              </div>
              <span className="text-lg font-extrabold text-slate-800">
                {loading ? "-" : stats.kelas}
              </span>
              <span className="mt-0.5 text-[10px] font-semibold tracking-wide text-slate-400">
                KELAS
              </span>
            </div>

            <div className="flex flex-col items-center justify-center px-2 py-4">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-lime-50 text-lime-600">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <span className="text-lg font-extrabold text-slate-800">
                {loading ? "-" : stats.laporan}
              </span>
              <span className="mt-0.5 text-[10px] font-semibold tracking-wide text-slate-400">
                LAPORAN
              </span>
            </div>
          </div>
        </section>

        {/* Menu Ekstra (Dipindah ke Paling Bawah, Tanpa Pengembang & Tanpa Broadcast) */}
        <section className="pt-2">
          <div className="mb-3 flex items-center gap-2">
            <Grid className="h-4 w-4 text-emerald-600" />
            <h3 className="text-xs font-bold tracking-wider text-slate-600">
              MENU EKSTRA
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/admin/asatidz"
              className="flex flex-col items-center justify-center rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100 transition hover:bg-emerald-50/40"
            >
              <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                <User className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold text-slate-700">
                Asatidz / Admin
              </span>
            </Link>

            <Link
              href="/admin/lembaga"
              className="flex flex-col items-center justify-center rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100 transition hover:bg-emerald-50/40"
            >
              <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-700">
                <Settings className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold text-slate-700">
                Pengaturan
              </span>
            </Link>
          </div>
        </section>

        <p className="pt-2 text-center text-[11px] text-slate-400">
          "Sebaik-baik kalian adalah yang mempelajari Al-Qur'an dan mengajarkannya." HR. Bukhari
        </p>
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
