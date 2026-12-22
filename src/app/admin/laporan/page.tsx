"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  ArrowLeft,
  Award,
  ClipboardList,
  Home,
  FileEdit,
  Users,
  LayoutGrid,
  History,
  Trash2,
} from "lucide-react";

interface SantriOption {
  id: string;
  nama_lengkap: string;
  nis: string | null;
}

interface TasmiItem {
  id: string;
  santri_id: string;
  kategori_juz: number;
  tanggal: string;
  penguji: string | null;
  catatan: string | null;
}

interface EvaluasiItem {
  id: string;
  santri_id: string;
  bulan: string;
  kendala: string | null;
  alasan_tidak_capai: string | null;
}

function LaporanContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramSantriId = searchParams.get("santri_id");

  const [tab, setTab] = useState<"tasmi" | "evaluasi">("tasmi");
  const [listSantri, setListSantri] = useState<SantriOption[]>([]);
  const [listTasmi, setListTasmi] = useState<TasmiItem[]>([]);
  const [listEvaluasi, setListEvaluasi] = useState<EvaluasiItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Form Tasmi'
  const [tSantriId, setTSantriId] = useState("");
  const [tKategori, setTKategori] = useState("1");
  const [tTanggal, setTTanggal] = useState(new Date().toISOString().split("T")[0]);
  const [tPenguji, setTPenguji] = useState("");
  const [tCatatan, setTCatatan] = useState("");

  // Form Evaluasi Bulanan
  const [eSantriId, setESantriId] = useState("");
  const [eBulan, setEBulan] = useState("Desember 2026");
  const [eKendala, setEKendala] = useState("");
  const [eAlasan, setEAlasan] = useState("");

  const [saving, setSaving] = useState(false);
  const [pesan, setPesan] = useState("");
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

      const { data: sData } = await supabase
        .from("santri")
        .select("id, nama_lengkap, nis")
        .order("nama_lengkap", { ascending: true });

      if (sData) {
        setListSantri(sData as SantriOption[]);
        if (paramSantriId) {
          setTSantriId(paramSantriId);
          setESantriId(paramSantriId);
        } else if (sData.length > 0) {
          if (!tSantriId) setTSantriId(sData[0].id);
          if (!eSantriId) setESantriId(sData[0].id);
        }
      }

      const { data: tasmiData } = await supabase
        .from("tasmi")
        .select("*")
        .order("tanggal", { ascending: false });
      if (tasmiData) setListTasmi(tasmiData as TasmiItem[]);

      const { data: evalData } = await supabase
        .from("evaluasi_bulanan")
        .select("*")
        .order("created_at", { ascending: false });
      if (evalData) setListEvaluasi(evalData as EvaluasiItem[]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [router, paramSantriId]);

  function getNamaSantri(id: string) {
    return listSantri.find((s) => s.id === id)?.nama_lengkap || "Santri";
  }

  async function handleSimpanTasmi(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setPesan("");
    setErrorMsg("");

    const { error } = await supabase.from("tasmi").insert([
      {
        santri_id: tSantriId,
        kategori_juz: Number(tKategori),
        tanggal: tTanggal,
        penguji: tPenguji.trim() || null,
        catatan: tCatatan.trim() || null,
      },
    ]);

    if (error) {
      setErrorMsg("Gagal menyimpan tasmi': " + error.message);
    } else {
      setPesan("Rekam jejak tasmi' sekali duduk berhasil disimpan!");
      setTPenguji("");
      setTCatatan("");
      await loadData();
    }
    setSaving(false);
  }

  async function handleSimpanEvaluasi(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setPesan("");
    setErrorMsg("");

    const { error } = await supabase.from("evaluasi_bulanan").insert([
      {
        santri_id: eSantriId,
        bulan: eBulan.trim(),
        kendala: eKendala.trim() || null,
        alasan_tidak_capai: eAlasan.trim() || null,
      },
    ]);

    if (error) {
      setErrorMsg("Gagal menyimpan evaluasi: " + error.message);
    } else {
      setPesan("Evaluasi bulanan berhasil disimpan!");
      setEKendala("");
      setEAlasan("");
      await loadData();
    }
    setSaving(false);
  }

  async function handleHapusTasmi(id: string) {
    if (!confirm("Hapus catatan tasmi' ini?")) return;
    await supabase.from("tasmi").delete().eq("id", id);
    await loadData();
  }

  async function handleHapusEvaluasi(id: string) {
    if (!confirm("Hapus evaluasi bulanan ini?")) return;
    await supabase.from("evaluasi_bulanan").delete().eq("id", id);
    await loadData();
  }

  const tasmiTampil = paramSantriId
    ? listTasmi.filter((t) => t.santri_id === paramSantriId)
    : listTasmi;

  const evaluasiTampil = paramSantriId
    ? listEvaluasi.filter((ev) => ev.santri_id === paramSantriId)
    : listEvaluasi;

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
            Tasmi&apos; &amp; Evaluasi
          </h1>
          <p className="text-xs text-green-100">
            {paramSantriId
              ? getNamaSantri(paramSantriId)
              : "Rekam Jejak Semua Santri"}
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-md space-y-4 px-4 pt-5">
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-100">
          <button
            onClick={() => {
              setTab("tasmi");
              setPesan("");
              setErrorMsg("");
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
              tab === "tasmi"
                ? "bg-[#15803d] text-white"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <Award className="h-4 w-4" />
            Tasmi&apos; Sekali Duduk
          </button>
          <button
            onClick={() => {
              setTab("evaluasi");
              setPesan("");
              setErrorMsg("");
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
              tab === "evaluasi"
                ? "bg-[#15803d] text-white"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            Evaluasi Bulanan
          </button>
        </div>

        {pesan && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-700">
            {pesan}
          </div>
        )}
        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {errorMsg}
          </div>
        )}

        {tab === "tasmi" ? (
          <>
            <form
              onSubmit={handleSimpanTasmi}
              className="space-y-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100"
            >
              <h2 className="text-sm font-bold text-slate-800">
                Catat Tasmi&apos; Baru
              </h2>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Pilih Santri
                </label>
                <select
                  value={tSantriId}
                  onChange={(e) => setTSantriId(e.target.value)}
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
                    Kategori Sekali Duduk
                  </label>
                  <select
                    value={tKategori}
                    onChange={(e) => setTKategori(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  >
                    <option value="1">1 Juz</option>
                    <option value="5">5 Juz</option>
                    <option value="10">10 Juz</option>
                    <option value="20">20 Juz</option>
                    <option value="30">30 Juz</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Tanggal
                  </label>
                  <input
                    type="date"
                    required
                    value={tTanggal}
                    onChange={(e) => setTTanggal(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Penguji (Opsional)
                </label>
                <input
                  type="text"
                  value={tPenguji}
                  onChange={(e) => setTPenguji(e.target.value)}
                  placeholder="Nama Ustadz/Ustadzah"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Catatan (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={tCatatan}
                  onChange={(e) => setTCatatan(e.target.value)}
                  placeholder="Contoh: Sangat lancar, tajwid mantap"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-[#15803d] py-2.5 text-sm font-bold text-white hover:bg-[#166534] disabled:opacity-50"
              >
                {saving ? "Menyimpan..." : "Simpan Tasmi'"}
              </button>
            </form>

            <div className="space-y-2.5">
              <h3 className="text-xs font-bold tracking-wider text-slate-500">
                RIWAYAT TASMI&apos;
              </h3>
              {loading ? (
                <p className="py-4 text-center text-xs text-slate-400">
                  Memuat...
                </p>
              ) : tasmiTampil.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-400">
                  Belum ada catatan tasmi&apos;.
                </p>
              ) : (
                tasmiTampil.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-start justify-between rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-100"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        {getNamaSantri(t.santri_id)}
                      </p>
                      <span className="mt-1 inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-700">
                        Sekali Duduk {t.kategori_juz} Juz
                      </span>
                      <p className="mt-1 text-[11px] text-slate-500">
                        {t.tanggal}
                        {t.penguji ? ` • Penguji: ${t.penguji}` : ""}
                      </p>
                      {t.catatan && (
                        <p className="mt-1 text-xs text-slate-600">
                          {t.catatan}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => handleHapusTasmi(t.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </>
        ) : (
          <>
            <form
              onSubmit={handleSimpanEvaluasi}
              className="space-y-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100"
            >
              <h2 className="text-sm font-bold text-slate-800">
                Catat Evaluasi Bulanan
              </h2>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Pilih Santri
                </label>
                <select
                  value={eSantriId}
                  onChange={(e) => setESantriId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  {listSantri.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nama_lengkap}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Bulan / Periode
                </label>
                <input
                  type="text"
                  required
                  value={eBulan}
                  onChange={(e) => setEBulan(e.target.value)}
                  placeholder="Contoh: Desember 2026"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Kendala Bulan Ini
                </label>
                <textarea
                  rows={2}
                  value={eKendala}
                  onChange={(e) => setEKendala(e.target.value)}
                  placeholder="Tuliskan kendala hafalan santri..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Alasan Tidak Mencapai Target (Jika Ada)
                </label>
                <textarea
                  rows={2}
                  value={eAlasan}
                  onChange={(e) => setEAlasan(e.target.value)}
                  placeholder="Contoh: Sempat izin sakit 4 hari"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-[#15803d] py-2.5 text-sm font-bold text-white hover:bg-[#166534] disabled:opacity-50"
              >
                {saving ? "Menyimpan..." : "Simpan Evaluasi"}
              </button>
            </form>

            <div className="space-y-2.5">
              <h3 className="text-xs font-bold tracking-wider text-slate-500">
                RIWAYAT EVALUASI
              </h3>
              {loading ? (
                <p className="py-4 text-center text-xs text-slate-400">
                  Memuat...
                </p>
              ) : evaluasiTampil.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-400">
                  Belum ada evaluasi bulanan.
                </p>
              ) : (
                evaluasiTampil.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-start justify-between rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-100"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-slate-800">
                        {getNamaSantri(ev.santri_id)}
                      </p>
                      <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                        {ev.bulan}
                      </span>
                      {ev.kendala && (
                        <p className="text-xs text-slate-600">
                          <strong>Kendala:</strong> {ev.kendala}
                        </p>
                      )}
                      {ev.alasan_tidak_capai && (
                        <p className="text-xs text-slate-600">
                          <strong>Alasan:</strong> {ev.alasan_tidak_capai}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => handleHapusEvaluasi(ev.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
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

export default function AdminLaporanPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f4f7f6] text-sm text-slate-500">
          Memuat halaman laporan...
        </div>
      }
    >
      <LaporanContent />
    </Suspense>
  );
}