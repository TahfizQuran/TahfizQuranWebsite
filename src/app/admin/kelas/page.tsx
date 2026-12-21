"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  LogOut,
  Plus,
  Search,
  Home,
  FileEdit,
  Users,
  LayoutGrid,
  History,
  ArrowLeft,
  X,
  Trash2,
} from "lucide-react";

interface Halaqah {
  id: string;
  nama_halaqah?: string;
  nama_kelas?: string;
  nama?: string;
  keterangan?: string;
  [key: string]: unknown;
}

export default function AdminKelasPage() {
  const router = useRouter();
  const [namaAdmin, setNamaAdmin] = useState("Admin Pusat");
  const [listKelas, setListKelas] = useState<Halaqah[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [namaBaru, setNamaBaru] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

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

      const { data, error } = await supabase.from("halaqah").select("*");

      if (!error && data) {
        setListKelas(data as Halaqah[]);
      }
    } catch (err) {
      console.error("Gagal memuat data halaqah:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [router]);

  function getNamaHalaqah(item: Halaqah) {
    return (
      item.nama_halaqah ||
      item.nama_kelas ||
      item.nama ||
      "Kelompok Halaqah"
    );
  }

  async function handleTambahKelas(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");

    try {
      // Mencoba insert ke kolom nama_halaqah
      const { error } = await supabase
        .from("halaqah")
        .insert([{ nama_halaqah: namaBaru.trim() }]);

      if (error) {
        setErrorMsg("Gagal menambah kelas: " + error.message);
        setSaving(false);
        return;
      }

      setNamaBaru("");
      setShowModal(false);
      await loadData();
    } catch (err) {
      setErrorMsg("Terjadi kesalahan saat menambah kelas.");
    } finally {
      setSaving(false);
    }
  }

  async function handleHapusKelas(id: string) {
    if (!confirm("Yakin ingin menghapus kelompok halaqah ini?")) return;
    await supabase.from("halaqah").delete().eq("id", id);
    await loadData();
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  const filtered = listKelas.filter((item) =>
    getNamaHalaqah(item).toLowerCase().includes(search.toLowerCase())
  );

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
            <h1 className="text-base font-bold leading-tight">Panel Asatidz</h1>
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
        <button
          onClick={() => {
            setErrorMsg("");
            setShowModal(true);
          }}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0f766e] py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0d9488]"
        >
          <Plus className="h-5 w-5" />
          Tambah Kelas Baru
        </button>

        {/* Kolom Pencarian */}
        <div className="relative">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari Kelas / Halaqah..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-2xl bg-white py-3 pr-4 pl-10 text-sm text-slate-700 shadow-sm ring-1 ring-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
          />
        </div>

        {/* Daftar Kelas */}
        <div className="space-y-3">
          {loading ? (
            <p className="py-8 text-center text-sm text-slate-400">
              Memuat data kelas...
            </p>
          ) : filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              Belum ada kelompok halaqah.
            </p>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-600">
                    <LayoutGrid className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">
                      {getNamaHalaqah(item)}
                    </h3>
                    {item.keterangan && (
                      <p className="text-xs text-slate-500">
                        {item.keterangan}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => handleHapusKelas(item.id)}
                  title="Hapus kelas"
                  className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <p className="pt-2 text-center text-[11px] text-slate-400">
          Dilarang keras untuk menjual aplikasi ini.
        </p>
      </main>

      {/* Modal Tambah Kelas */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-800">
                Tambah Kelompok Halaqah
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="mb-3 rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleTambahKelas} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Nama Kelas / Halaqah
                </label>
                <input
                  type="text"
                  required
                  value={namaBaru}
                  onChange={(e) => setNamaBaru(e.target.value)}
                  placeholder="Contoh: Abu Bakar"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="mt-2 w-full rounded-xl bg-[#0f766e] py-2.5 text-sm font-bold text-white transition hover:bg-[#0d9488] disabled:opacity-50"
              >
                {saving ? "Menyimpan..." : "Simpan Kelas"}
              </button>
            </form>
          </div>
        </div>
      )}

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
            className="flex flex-col items-center justify-center py-2.5 text-[#15803d]"
          >
            <LayoutGrid className="h-5 w-5" />
            <span className="mt-1 text-[10px] font-bold">Data Kelas</span>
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