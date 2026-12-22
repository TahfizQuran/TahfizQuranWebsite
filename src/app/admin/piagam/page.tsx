"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  ArrowLeft,
  Award,
  Printer,
  Home,
  FileEdit,
  Users,
  LayoutGrid,
  History,
} from "lucide-react";

interface SantriOption {
  id: string;
  nama_lengkap: string;
  nis: string | null;
  halaqah: string | null;
}

function PiagamContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramSantriId = searchParams.get("santri_id");

  const [listSantri, setListSantri] = useState<SantriOption[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [namaLembaga, setNamaLembaga] = useState("Lembaga Pendidikan Al-Quran");
  const [namaPimpinan, setNamaPimpinan] = useState("Mudir TPQ");
  const [kota, setKota] = useState("Makassar");

  // Isian Piagam yang bisa diedit
  const [judulPiagam, setJudulPiagam] = useState("SERTIFIKAT TAHFIDZ QUR'AN");
  const [capaian, setCapaian] = useState("Juz 30 (Juz 'Amma)");
  const [predikat, setPredikat] = useState("Mumtaz (Sangat Baik)");
  const [nomorPiagam, setNomorPiagam] = useState("001/TQ/XII/2026");
  const [tanggalCetak, setTanggalCetak] = useState("");

  useEffect(() => {
    const now = new Date();
    setTanggalCetak(
      now.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    );

    async function loadData() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      const { data: santriData } = await supabase
        .from("santri")
        .select("id, nama_lengkap, nis, halaqah")
        .order("nama_lengkap", { ascending: true });

      if (santriData && santriData.length > 0) {
        setListSantri(santriData as SantriOption[]);
        if (paramSantriId) {
          setSelectedId(paramSantriId);
        } else {
          setSelectedId(santriData[0].id);
        }
      }

      const { data: lembaga } = await supabase
        .from("profil_lembaga")
        .select("*")
        .limit(1)
        .maybeSingle();

      if (lembaga) {
        if (lembaga.nama_lembaga) setNamaLembaga(lembaga.nama_lembaga);
        if (lembaga.nama_pimpinan) setNamaPimpinan(lembaga.nama_pimpinan);
      }
    }

    loadData();
  }, [router, paramSantriId]);

  const santriTerpilih = listSantri.find((s) => s.id === selectedId);

  function handleCetak() {
    window.print();
  }

  return (
    <div className="min-h-screen bg-[#f4f7f6] pb-24 print:bg-white print:pb-0">
      {/* Header (Disembunyikan saat cetak PDF) */}
      <header className="sticky top-0 z-20 flex items-center justify-between bg-[#15803d] px-4 py-3 text-white shadow-sm print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/santri"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-base font-bold leading-tight">
              Cetak Piagam PDF
            </h1>
            <p className="text-xs text-green-100">Sertifikat Hafalan Santri</p>
          </div>
        </div>
        <button
          onClick={handleCetak}
          className="flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-[#15803d] shadow-sm transition hover:bg-green-50"
        >
          <Printer className="h-4 w-4" />
          Cetak PDF
        </button>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 pt-5 print:m-0 print:max-w-none print:p-0">
        {/* Form Pengaturan Piagam (Disembunyikan saat cetak PDF) */}
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100 print:hidden">
          <div className="mb-4 flex items-center gap-2">
            <Award className="h-5 w-5 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-800">
              Data Sertifikat / Piagam
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Pilih Santri
              </label>
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                {listSantri.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nama_lengkap} {s.nis ? `(${s.nis})` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Nomor Piagam
              </label>
              <input
                type="text"
                value={nomorPiagam}
                onChange={(e) => setNomorPiagam(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Judul Piagam
              </label>
              <input
                type="text"
                value={judulPiagam}
                onChange={(e) => setJudulPiagam(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Capaian Hafalan
              </label>
              <input
                type="text"
                value={capaian}
                onChange={(e) => setCapaian(e.target.value)}
                placeholder="Contoh: Juz 30 (Juz 'Amma)"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Predikat
              </label>
              <input
                type="text"
                value={predikat}
                onChange={(e) => setPredikat(e.target.value)}
                placeholder="Contoh: Mumtaz (Sangat Baik)"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Kota &amp; Tanggal
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={kota}
                  onChange={(e) => setKota(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
                <input
                  type="text"
                  value={tanggalCetak}
                  onChange={(e) => setTanggalCetak(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleCetak}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#15803d] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#166534]"
          >
            <Printer className="h-4 w-4" />
            Cetak / Simpan sebagai PDF (A4 Landscape)
          </button>
        </section>

        {/* Preview Lembar Piagam Resmi (Yang Akan Tercetak PDF) */}
        <section className="overflow-hidden rounded-2xl bg-white p-3 shadow-md ring-1 ring-slate-200 print:rounded-none print:p-0 print:shadow-none print:ring-0">
          <div className="relative flex min-h-[520px] flex-col items-center justify-between border-[12px] border-double border-[#15803d] bg-[#fffdf7] px-8 py-10 text-center print:min-h-[190mm] print:w-full">
            {/* Sudut Ornamen Tipis */}
            <div className="pointer-events-none absolute top-3 right-3 bottom-3 left-3 border border-amber-500/60" />

            {/* Bagian Atas: Basmalah & Lembaga */}
            <div className="space-y-1">
              <p className="font-serif text-xl text-[#15803d]">
                بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
              </p>
              <p className="text-xs font-bold tracking-[0.25em] text-amber-700 uppercase">
                {namaLembaga}
              </p>
              <h2 className="pt-3 font-serif text-3xl font-extrabold tracking-wide text-[#166534]">
                {judulPiagam}
              </h2>
              <p className="text-xs font-medium text-slate-500">
                Nomor: {nomorPiagam}
              </p>
            </div>

            {/* Bagian Tengah: Nama Santri & Capaian */}
            <div className="my-6 space-y-3">
              <p className="text-sm text-slate-600">
                Diberikan dengan penuh rasa bangga kepada:
              </p>
              <h3 className="border-b-2 border-amber-500/70 px-8 pb-2 font-serif text-4xl font-bold text-slate-800">
                {santriTerpilih?.nama_lengkap || "Nama Santri"}
              </h3>
              <p className="text-xs font-medium text-slate-500">
                {santriTerpilih?.nis ? `NIS: ${santriTerpilih.nis}` : ""}
                {santriTerpilih?.nis && santriTerpilih?.halaqah ? " • " : ""}
                {santriTerpilih?.halaqah ? santriTerpilih.halaqah : ""}
              </p>
              <p className="mx-auto max-w-xl pt-2 text-sm leading-relaxed text-slate-700">
                Telah menyelesaikan hafalan Al-Qur&apos;an dengan baik pada{" "}
                <strong className="text-[#15803d]">{capaian}</strong> dengan
                predikat <strong className="text-amber-700">{predikat}</strong>.
                Semoga Allah SWT senantiasa memberkahi dan menjadikannya
                penjaga Al-Qur&apos;an yang istiqamah.
              </p>
            </div>

            {/* Bagian Bawah: Tanda Tangan */}
            <div className="grid w-full max-w-xl grid-cols-2 gap-8 pt-4 text-sm text-slate-700">
              <div className="flex flex-col items-center">
                <p className="text-xs text-slate-500">Mengetahui,</p>
                <p className="text-xs font-semibold">Koordinator Tahfidz</p>
                <div className="h-14" />
                <p className="border-t border-slate-400 px-6 pt-1 text-xs font-bold">
                  ___________________
                </p>
              </div>
              <div className="flex flex-col items-center">
                <p className="text-xs text-slate-500">
                  {kota}, {tanggalCetak}
                </p>
                <p className="text-xs font-semibold">Pimpinan Lembaga</p>
                <div className="h-14" />
                <p className="border-t border-slate-400 px-6 pt-1 text-xs font-bold">
                  {namaPimpinan}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Bottom Navigation Bar (Disembunyikan saat cetak PDF) */}
      <nav className="fixed right-0 bottom-0 left-0 z-30 border-t border-slate-200 bg-white shadow-[0_-2px_10px_rgba(0,0,0,0.04)] print:hidden">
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

export default function AdminPiagamPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f4f7f6] text-sm text-slate-500">
          Memuat halaman piagam...
        </div>
      }
    >
      <PiagamContent />
    </Suspense>
  );
}