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
  Pencil,
  Calendar,
  User,
} from "lucide-react";

interface Halaqah {
  id: string;
  nama_halaqah: string;
  nama_muhaffiz: string | null;
  hari: string | null;
}

export default function AdminKelasPage() {
  const router = useRouter();
  const [namaAdmin, setNamaAdmin] = useState("Admin Pusat");
  const [listKelas, setListKelas] = useState<Halaqah[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // State Modal Tambah / Edit
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [namaHalaqah, setNamaHalaqah] = useState("");
  const [namaMuhaffiz, setNamaMuhaffiz] = useState("");
  const [hari, setHari] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [pesan, setPesan] = useState("");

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
        .from("halaqah")
        .select("id, nama_halaqah, nama_muhaffiz, hari")
        .order("nama_halaqah", { ascending: true });

      if (!error && data) {
        setListKelas(data as Halaqah[]);
      }
    } catch (err) {
      console.error("Gagal memuat jadwal halaqah:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [router]);

  function openTambahModal() {
    setEditId(null);
    setNamaHalaqah("");
    setNamaMuhaffiz("");
    setHari("");
    setErrorMsg("");
    setShowModal(true);
  }

  function openEditModal(item: Halaqah) {
    setEditId(item.id);
    setNamaHalaqah(item.nama_halaqah || "");
    setNamaMuhaffiz(item.nama_muhaffiz || "");
    setHari(item.hari || "");
    setErrorMsg("");
    setShowModal(true);
  }

  async function handleSimpan(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    setPesan("");

    try {
      const payload = {
        nama_halaqah: namaHalaqah.trim(),
        nama_muhaffiz: namaMuhaffiz.trim() || null,
        hari: hari.trim() || null,
      };

      if (editId) {
        const { error } = await supabase
          .from("halaqah")
          .update(payload)
          .eq("id", editId);

        if (error) {
          setErrorMsg("Gagal memperbarui jadwal: " + error.message);
          setSaving(false);
          return;
        }
        setPesan("Jadwal halaqah berhasil diperbarui!");
      } else {
        const { error } = await supabase.from("halaqah").insert([payload]);

        if (error) {
          setErrorMsg("Gagal menambah halaqah: " + error.message);
          setSaving(false);
          return;
        }
        setPesan("Kelompok halaqah baru berhasil ditambahkan!");
      }

      setShowModal(false);
      await loadData();
    } catch {
      setErrorMsg("Terjadi kesalahan saat menyimpan data.");
    } finally {
      setSaving(false);
    }
  }

  async function handleHapus(id: string, nama: string) {
    if (!confirm(`Yakin ingin menghapus "${nama}"?`)) return;
    await supabase.from("halaqah").delete().eq("id", id);
    setPesan(`"${nama}" berhasil dihapus.`);
    await loadData();
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  const filtered = listKelas.filter((item) => {
    const q = search.toLowerCase();
    return (
      (item.nama_halaqah || "").toLowerCase().includes(q) ||
      (item.nama_muhaffiz || "").toLowerCase().includes(q) ||
      (item.hari || "").toLowerCase().includes(q)
    );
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
              Jadwal Halaqah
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
        <button
          onClick={openTambahModal}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0f766e] py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0d9488]"
        >
          <Plus className="h-5 w-5" />
          Tambah Kelas / Jadwal Halaqah
        </button>

        {pesan && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-700">
            {pesan}
          </div>
        )}

        {/* Kolom Pencarian */}
        <div className="relative">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama halaqah, ustadz, atau hari..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-2xl bg-white py-3 pr-4 pl-10 text-sm text-slate-700 shadow-sm ring-1 ring-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
          />
        </div>

        {/* Daftar Halaqah & Jadwal */}
        <div className="space-y-3">
          {loading ? (
            <p className="py-8 text-center text-sm text-slate-400">
              Memuat jadwal halaqah...
            </p>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-100">
              <LayoutGrid className="mx-auto mb-2 h-8 w-8 text-slate-300" />
              <p className="text-sm text-slate-500">
                Belum ada jadwal halaqah.
              </p>
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-600">
                      <LayoutGrid className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-800">
                        {item.nama_halaqah}
                      </h3>
                      <div className="mt-1.5 space-y-1 text-xs text-slate-500">
                        <p className="flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 text-slate-400" />
                          <span>
                            {item.nama_muhaffiz || "Muhaffiz belum diatur"}
                          </span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          <span>{item.hari || "Jadwal belum diatur"}</span>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      onClick={() => openEditModal(item)}
                      title="Edit jadwal"
                      className="rounded-lg p-2 text-slate-400 hover:bg-teal-50 hover:text-teal-700"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleHapus(item.id, item.nama_halaqah)}
                      title="Hapus kelas"
                      className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Modal Tambah / Edit Jadwal Halaqah */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-800">
                {editId ? "Edit Jadwal Halaqah" : "Tambah Halaqah Baru"}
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

            <form onSubmit={handleSimpan} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Nama Kelas / Halaqah
                </label>
                <input
                  type="text"
                  required
                  value={namaHalaqah}
                  onChange={(e) => setNamaHalaqah(e.target.value)}
                  placeholder="Contoh: Halaqah A"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Nama Muhaffiz / Ustadz
                </label>
                <input
                  type="text"
                  value={namaMuhaffiz}
                  onChange={(e) => setNamaMuhaffiz(e.target.value)}
                  placeholder="Contoh: Ustadz Taufik"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Hari &amp; Jam Pertemuan
                </label>
                <input
                  type="text"
                  value={hari}
                  onChange={(e) => setHari(e.target.value)}
                  placeholder="Contoh: Senin - Jumat, 16.00 WITA"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="mt-2 w-full rounded-xl bg-[#0f766e] py-2.5 text-sm font-bold text-white transition hover:bg-[#0d9488] disabled:opacity-50"
              >
                {saving
                  ? "Menyimpan..."
                  : editId
                  ? "Simpan Perubahan"
                  : "Simpan Halaqah"}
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