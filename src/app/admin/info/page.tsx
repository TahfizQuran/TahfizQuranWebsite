"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  ArrowLeft,
  Megaphone,
  HeartHandshake,
  Trash2,
  Home,
  FileEdit,
  Users,
  LayoutGrid,
  History,
} from "lucide-react";

interface InfoItem {
  id: string;
  judul: string;
  kategori: string;
  isi: string;
  tanggal_kegiatan: string | null;
}

interface ParentingItem {
  id: string;
  judul: string;
  edisi: string | null;
  isi: string;
}

export default function AdminInfoPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"info" | "parenting">("info");
  const [listInfo, setListInfo] = useState<InfoItem[]>([]);
  const [listParenting, setListParenting] = useState<ParentingItem[]>([]);

  // Form Info Pondok
  const [iJudul, setIJudul] = useState("");
  const [iKategori, setIKategori] = useState("Umum");
  const [iTanggal, setITanggal] = useState("");
  const [iIsi, setIIsi] = useState("");

  // Form Catatan Parenting
  const [pJudul, setPJudul] = useState("");
  const [pEdisi, setPEdisi] = useState("");
  const [pIsi, setPIsi] = useState("");

  const [saving, setSaving] = useState(false);
  const [pesan, setPesan] = useState("");

  async function loadData() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.replace("/login");
      return;
    }

    const { data: infoData } = await supabase
      .from("informasi_pondok")
      .select("*")
      .order("created_at", { ascending: false });
    if (infoData) setListInfo(infoData as InfoItem[]);

    const { data: parentData } = await supabase
      .from("catatan_parenting")
      .select("*")
      .order("created_at", { ascending: false });
    if (parentData) setListParenting(parentData as ParentingItem[]);
  }

  useEffect(() => {
    loadData();
  }, [router]);

  async function handleSimpanInfo(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setPesan("");
    const { error } = await supabase.from("informasi_pondok").insert([
      {
        judul: iJudul.trim(),
        kategori: iKategori,
        tanggal_kegiatan: iTanggal || null,
        isi: iIsi.trim(),
      },
    ]);
    if (!error) {
      setPesan("Informasi pondok berhasil dipublikasikan!");
      setIJudul("");
      setITanggal("");
      setIIsi("");
      await loadData();
    }
    setSaving(false);
  }

  async function handleSimpanParenting(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setPesan("");
    const { error } = await supabase.from("catatan_parenting").insert([
      {
        judul: pJudul.trim(),
        edisi: pEdisi.trim() || null,
        isi: pIsi.trim(),
      },
    ]);
    if (!error) {
      setPesan("Catatan parenting berhasil diperbarui!");
      setPJudul("");
      setPEdisi("");
      setPIsi("");
      await loadData();
    }
    setSaving(false);
  }

  async function hapusInfo(id: string) {
    if (!confirm("Hapus informasi ini?")) return;
    await supabase.from("informasi_pondok").delete().eq("id", id);
    await loadData();
  }

  async function hapusParenting(id: string) {
    if (!confirm("Hapus catatan parenting ini?")) return;
    await supabase.from("catatan_parenting").delete().eq("id", id);
    await loadData();
  }

  return (
    <div className="min-h-screen bg-[#f4f7f6] pb-24">
      <header className="sticky top-0 z-20 flex items-center gap-3 bg-[#15803d] px-4 py-3 text-white shadow-sm">
        <Link
          href="/admin"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-base font-bold leading-tight">
            Info &amp; Parenting
          </h1>
          <p className="text-xs text-green-100">
            Pengumuman Pondok &amp; Materi Wali
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-md space-y-4 px-4 pt-5">
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-100">
          <button
            onClick={() => {
              setTab("info");
              setPesan("");
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold ${
              tab === "info" ? "bg-[#15803d] text-white" : "text-slate-500"
            }`}
          >
            <Megaphone className="h-4 w-4" />
            Info Pondok
          </button>
          <button
            onClick={() => {
              setTab("parenting");
              setPesan("");
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold ${
              tab === "parenting" ? "bg-[#15803d] text-white" : "text-slate-500"
            }`}
          >
            <HeartHandshake className="h-4 w-4" />
            Parenting
          </button>
        </div>

        {pesan && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-700">
            {pesan}
          </div>
        )}

        {tab === "info" ? (
          <>
            <form
              onSubmit={handleSimpanInfo}
              className="space-y-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100"
            >
              <h2 className="text-sm font-bold text-slate-800">
                Tambah Informasi Pondok
              </h2>
              <input
                type="text"
                required
                value={iJudul}
                onChange={(e) => setIJudul(e.target.value)}
                placeholder="Judul (contoh: Info Libur Akhir Tahun)"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={iKategori}
                  onChange={(e) => setIKategori(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="Umum">Umum</option>
                  <option value="Libur">Libur</option>
                  <option value="Kegiatan">Kegiatan</option>
                </select>
                <input
                  type="date"
                  value={iTanggal}
                  onChange={(e) => setITanggal(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <textarea
                rows={3}
                required
                value={iIsi}
                onChange={(e) => setIIsi(e.target.value)}
                placeholder="Isi pengumuman untuk orang tua..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-[#15803d] py-2.5 text-sm font-bold text-white"
              >
                {saving ? "Menyimpan..." : "Publikasikan Info"}
              </button>
            </form>

            <div className="space-y-2.5">
              {listInfo.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-100"
                >
                  <div className="space-y-1">
                    <span className="inline-block rounded-full bg-sky-50 px-2.5 py-0.5 text-[10px] font-bold text-sky-700">
                      {item.kategori}
                      {item.tanggal_kegiatan ? ` • ${item.tanggal_kegiatan}` : ""}
                    </span>
                    <p className="text-sm font-bold text-slate-800">
                      {item.judul}
                    </p>
                    <p className="text-xs text-slate-600">{item.isi}</p>
                  </div>
                  <button
                    onClick={() => hapusInfo(item.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <form
              onSubmit={handleSimpanParenting}
              className="space-y-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100"
            >
              <h2 className="text-sm font-bold text-slate-800">
                Tambah Materi Parenting
              </h2>
              <input
                type="text"
                required
                value={pJudul}
                onChange={(e) => setPJudul(e.target.value)}
                placeholder="Judul Materi"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={pEdisi}
                onChange={(e) => setPEdisi(e.target.value)}
                placeholder="Edisi (contoh: Pekan ke-4 Desember 2026)"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <textarea
                rows={4}
                required
                value={pIsi}
                onChange={(e) => setPIsi(e.target.value)}
                placeholder="Tuliskan materi parenting ringkas untuk orang tua..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-[#15803d] py-2.5 text-sm font-bold text-white"
              >
                {saving ? "Menyimpan..." : "Simpan Materi Parenting"}
              </button>
            </form>

            <div className="space-y-2.5">
              {listParenting.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-100"
                >
                  <div className="space-y-1">
                    {item.edisi && (
                      <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                        {item.edisi}
                      </span>
                    )}
                    <p className="text-sm font-bold text-slate-800">
                      {item.judul}
                    </p>
                    <p className="whitespace-pre-line text-xs text-slate-600">
                      {item.isi}
                    </p>
                  </div>
                  <button
                    onClick={() => hapusParenting(item.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </main>

      <nav className="fixed right-0 bottom-0 left-0 z-30 border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-md grid-cols-5">
          <Link href="/admin" className="flex flex-col items-center py-2.5 text-slate-400">
            <Home className="h-5 w-5" />
            <span className="mt-1 text-[10px]">Beranda</span>
          </Link>
          <Link href="/admin/setoran" className="flex flex-col items-center py-2.5 text-slate-400">
            <FileEdit className="h-5 w-5" />
            <span className="mt-1 text-[10px]">Input Setoran</span>
          </Link>
          <Link href="/admin/santri" className="flex flex-col items-center py-2.5 text-slate-400">
            <Users className="h-5 w-5" />
            <span className="mt-1 text-[10px]">Data Santri</span>
          </Link>
          <Link href="/admin/kelas" className="flex flex-col items-center py-2.5 text-slate-400">
            <LayoutGrid className="h-5 w-5" />
            <span className="mt-1 text-[10px]">Data Kelas</span>
          </Link>
          <Link href="/admin/riwayat" className="flex flex-col items-center py-2.5 text-slate-400">
            <History className="h-5 w-5" />
            <span className="mt-1 text-[10px]">Riwayat</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}