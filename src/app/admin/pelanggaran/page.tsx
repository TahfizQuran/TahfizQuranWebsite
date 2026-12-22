"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  ArrowLeft,
  ShieldAlert,
  Trash2,
  Home,
  FileEdit,
  Users,
  LayoutGrid,
  History,
} from "lucide-react";

interface SantriOption {
  id: string;
  nama_lengkap: string;
}

interface PelanggaranItem {
  id: string;
  santri_id: string;
  tanggal: string;
  jenis_pelanggaran: string;
  kronologi: string | null;
  tindak_lanjut: string | null;
  status: string;
}

function PelanggaranContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramSantriId = searchParams.get("santri_id");

  const [listSantri, setListSantri] = useState<SantriOption[]>([]);
  const [listData, setListData] = useState<PelanggaranItem[]>([]);
  const [santriId, setSantriId] = useState("");
  const [tanggal, setTanggal] = useState(new Date().toISOString().split("T")[0]);
  const [jenis, setJenis] = useState("");
  const [kronologi, setKronologi] = useState("");
  const [tindakLanjut, setTindakLanjut] = useState("");
  const [status, setStatus] = useState("Aktif");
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

    const { data: sData } = await supabase
      .from("santri")
      .select("id, nama_lengkap")
      .order("nama_lengkap", { ascending: true });
    if (sData) {
      setListSantri(sData as SantriOption[]);
      if (paramSantriId) {
        setSantriId(paramSantriId);
      } else if (!santriId && sData.length > 0) {
        setSantriId(sData[0].id);
      }
    }

    const { data: pData } = await supabase
      .from("catatan_pelanggaran")
      .select("*")
      .order("tanggal", { ascending: false });
    if (pData) setListData(pData as PelanggaranItem[]);
  }

  useEffect(() => {
    loadData();
  }, [router, paramSantriId]);

  function getNama(id: string) {
    return listSantri.find((s) => s.id === id)?.nama_lengkap || "Santri";
  }

  async function handleSimpan(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setPesan("");

    const { error } = await supabase.from("catatan_pelanggaran").insert([
      {
        santri_id: santriId,
        tanggal,
        jenis_pelanggaran: jenis.trim(),
        kronologi: kronologi.trim() || null,
        tindak_lanjut: tindakLanjut.trim() || null,
        status,
      },
    ]);

    if (!error) {
      setPesan("Catatan privat berhasil disimpan (hanya terlihat oleh wali yang bersangkutan).");
      setJenis("");
      setKronologi("");
      setTindakLanjut("");
      await loadData();
    }
    setSaving(false);
  }

  async function handleHapus(id: string) {
    if (!confirm("Hapus catatan pelanggaran ini?")) return;
    await supabase.from("catatan_pelanggaran").delete().eq("id", id);
    await loadData();
  }

  const dataTampil = paramSantriId
    ? listData.filter((item) => item.santri_id === paramSantriId)
    : listData;

  return (
    <div className="min-h-screen bg-[#f4f7f6] pb-24">
      <header className="sticky top-0 z-20 flex items-center gap-3 bg-[#15803d] px-4 py-3 text-white shadow-sm">
        <Link
          href={paramSantriId ? "/admin/santri" : "/admin"}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-base font-bold leading-tight">
            Catatan Pelanggaran
          </h1>
          <p className="text-xs text-green-100">
            {paramSantriId
              ? `${getNama(paramSantriId)} • Privat`
              : "Privat • Semua Santri"}
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-md space-y-4 px-4 pt-5">
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <p>
            Setiap catatan di sini bersifat <strong>privat &amp; rahasia</strong>.
            Hanya bisa dibaca oleh Admin dan akun orang tua dari santri yang
            bersangkutan.
          </p>
        </div>

        {pesan && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-700">
            {pesan}
          </div>
        )}

        <form
          onSubmit={handleSimpan}
          className="space-y-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100"
        >
          <h2 className="text-sm font-bold text-slate-800">
            Tambah Catatan Baru
          </h2>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Santri
            </label>
            <select
              value={santriId}
              onChange={(e) => setSantriId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              {listSantri.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama_lengkap}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Tanggal
              </label>
              <input
                type="date"
                required
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="Aktif">Aktif</option>
                <option value="Selesai / Dibina">Selesai / Dibina</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Jenis Pelanggaran
            </label>
            <input
              type="text"
              required
              value={jenis}
              onChange={(e) => setJenis(e.target.value)}
              placeholder="Contoh: Terlambat hadir halaqah"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Kronologi (Opsional)
            </label>
            <textarea
              rows={2}
              value={kronologi}
              onChange={(e) => setKronologi(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Tindak Lanjut / Pembinaan (Opsional)
            </label>
            <textarea
              rows={2}
              value={tindakLanjut}
              onChange={(e) => setTindakLanjut(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-rose-600 py-2.5 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-50"
          >
            {saving ? "Menyimpan..." : "Simpan Catatan Privat"}
          </button>
        </form>

        <div className="space-y-2.5">
          {dataTampil.length === 0 ? (
            <p className="py-4 text-center text-xs text-slate-400">
              Belum ada catatan pelanggaran.
            </p>
          ) : (
            dataTampil.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-100"
              >
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-800">
                    {getNama(item.santri_id)}
                  </p>
                  <span className="inline-block rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-700">
                    {item.jenis_pelanggaran} • {item.status}
                  </span>
                  <p className="text-[11px] text-slate-400">{item.tanggal}</p>
                  {item.kronologi && (
                    <p className="text-xs text-slate-600">{item.kronologi}</p>
                  )}
                  {item.tindak_lanjut && (
                    <p className="text-xs text-emerald-700">
                      <strong>Tindak lanjut:</strong> {item.tindak_lanjut}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => handleHapus(item.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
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

export default function AdminPelanggaranPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f4f7f6] text-sm text-slate-500">
          Memuat halaman pelanggaran...
        </div>
      }
    >
      <PelanggaranContent />
    </Suspense>
  );
}