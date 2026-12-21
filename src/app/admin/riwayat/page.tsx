"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  LogOut,
  Search,
  Home,
  FileEdit,
  Users,
  LayoutGrid,
  History,
  ArrowLeft,
  Calendar,
} from "lucide-react";

interface SetoranItem {
  id: string;
  created_at?: string;
  tanggal?: string;
  jenis?: string;
  kategori?: string;
  surah?: string;
  ayat?: string;
  kualitas?: string;
  nilai?: string;
  catatan?: string;
  santri?: { nama_lengkap?: string; nama?: string } | null;
  [key: string]: unknown;
}

export default function AdminRiwayatPage() {
  const router = useRouter();
  const [namaAdmin, setNamaAdmin] = useState("Admin Pusat");
  const [listRiwayat, setListRiwayat] = useState<SetoranItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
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

        const { data, error } = await supabase
          .from("setoran")
          .select("*, santri(*)")
          .order("created_at", { ascending: false })
          .limit(50);

        if (!error && data) {
          setListRiwayat(data as SetoranItem[]);
        } else {
          // Fallback jika relasi/created_at berbeda
          const fallback = await supabase.from("setoran").select("*").limit(50);
          if (fallback.data) setListRiwayat(fallback.data as SetoranItem[]);
        }
      } catch (err) {
        console.error("Gagal memuat riwayat:", err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  function formatTanggal(tgl?: string) {
    if (!tgl) return "-";
    try {
      return new Date(tgl).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return tgl;
    }
  }

  const filtered = listRiwayat.filter((item) => {
    const q = search.toLowerCase();
    const namaSantri = (
      item.santri?.nama_lengkap ||
      item.santri?.nama ||
      ""
    ).toLowerCase();
    const surah = (item.surah || "").toLowerCase();
    const catatan = (item.catatan || "").toLowerCase();
    return namaSantri.includes(q) || surah.includes(q) || catatan.includes(q);
  });

  return (
    <div className="min-h-screen bg-[#f4f7f6] pb-24">
      {/* Header Hijau */}
      <header className="sticky top-0 z-20 flex items-center justify-between bg-[#15803d] px-4 py-3 text-white shadow-sm">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-base font-bold leading-tight">
              Riwayat Aktivitas
            </h1>
            <p className="text-xs text-green-100">{namaAdmin}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 hover:bg-white/25"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </header>

      <main className="mx-auto max-w-md space-y-4 px-4 pt-5">
        {/* Kolom Pencarian */}
        <div className="relative">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama santri atau surah..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-2xl bg-white py-3 pr-4 pl-10 text-sm text-slate-700 shadow-sm ring-1 ring-slate-200 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
          />
        </div>

        {/* Daftar Riwayat */}
        <div className="space-y-3">
          {loading ? (
            <p className="py-8 text-center text-sm text-slate-400">
              Memuat riwayat...
            </p>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-100">
              <History className="mx-auto mb-2 h-8 w-8 text-slate-300" />
              <p className="text-sm text-slate-500">
                Belum ada riwayat input setoran.
              </p>
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">
                      {item.santri?.nama_lengkap ||
                        item.santri?.nama ||
                        "Santri"}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-emerald-700">
                      {item.jenis || item.kategori || "Setoran"} •{" "}
                      {item.surah || "-"} {item.ayat ? `Ayat ${item.ayat}` : ""}
                    </p>
                  </div>
                  {(item.kualitas || item.nilai) && (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                      {item.kualitas || item.nilai}
                    </span>
                  )}
                </div>

                {item.catatan && (
                  <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
                    {item.catatan}
                  </p>
                )}

                <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{formatTanggal(item.created_at || item.tanggal)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed right-0 bottom-0 left-0 z-30 border-t border-slate-200 bg-white shadow-[0_-2px_10px_rgba(0,0,0,0.04)]">
        <div className="mx-auto grid max-w-md grid-cols-5">
          <Link
            href="/admin"
            className="flex flex-col items-center justify-center py-2.5 text-slate-400 hover:text-[#15803d]"
          >
            <Home className="h-5 w-5" />
            <span className="mt-1 text-[10px] font-medium">Beranda</span>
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
            className="flex flex-col items-center justify-center py-2.5 text-[#15803d]"
          >
            <History className="h-5 w-5" />
            <span className="mt-1 text-[10px] font-bold">Riwayat</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}