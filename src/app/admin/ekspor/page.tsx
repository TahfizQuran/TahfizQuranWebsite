"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  ClipboardList,
  Download,
  FileEdit,
  FileSpreadsheet,
  Filter,
  History,
  Home,
  LayoutGrid,
  ShieldAlert,
  Users,
} from "lucide-react";

interface SantriMap {
  [id: string]: { nama: string; nis: string; halaqah: string };
}

type FilterMode = "semua" | "bulan" | "rentang";

const NAMA_BULAN_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export default function AdminEksporPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [santriMap, setSantriMap] = useState<SantriMap>({});
  const [pesan, setPesan] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // State Filter (diinisialisasi kosong agar aman saat build Next.js 16)
  const [filterMode, setFilterMode] = useState<FilterMode>("bulan");
  const [bulanPilihan, setBulanPilihan] = useState("");
  const [tglMulai, setTglMulai] = useState("");
  const [tglSelesai, setTglSelesai] = useState("");

  useEffect(() => {
    // Isi tanggal/bulan default di sisi client (di dalam useEffect)
    const now = new Date();
    const tahun = now.getFullYear();
    const bulan = String(now.getMonth() + 1).padStart(2, "0");
    setBulanPilihan(`${tahun}-${bulan}`);
    setTglMulai(`${tahun}-${bulan}-01`);
    setTglSelesai(now.toISOString().split("T")[0]);

    async function checkAuthAndLoadSantri() {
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
          .select("id, nama_lengkap, nis, halaqah");

        const map: SantriMap = {};
        if (sData) {
          sData.forEach((s) => {
            map[s.id] = {
              nama: s.nama_lengkap || "-",
              nis: s.nis || "-",
              halaqah: s.halaqah || "-",
            };
          });
        }
        setSantriMap(map);
      } catch (err) {
        console.error("Gagal memuat data awal:", err);
      } finally {
        setLoading(false);
      }
    }
    checkAuthAndLoadSantri();
  }, [router]);

  // Hitung batas tanggal aktif berdasarkan mode filter
  function getRentangAktif(): {
    mulai: string | null;
    selesai: string | null;
    suffixFile: string;
    labelPeriode: string;
  } {
    if (filterMode === "semua") {
      return {
        mulai: null,
        selesai: null,
        suffixFile: "Semua_Data",
        labelPeriode: "Semua Data",
      };
    }

    if (filterMode === "bulan" && bulanPilihan) {
      const [tahunStr, bulanStr] = bulanPilihan.split("-");
      const tahun = Number(tahunStr);
      const bulan = Number(bulanStr);
      const lastDay = new Date(tahun, bulan, 0).getDate();
      const mulai = `${tahunStr}-${bulanStr}-01`;
      const selesai = `${tahunStr}-${bulanStr}-${String(lastDay).padStart(2, "0")}`;
      const namaBulan = NAMA_BULAN_ID[bulan - 1] || bulanStr;
      return {
        mulai,
        selesai,
        suffixFile: bulanPilihan,
        labelPeriode: `${namaBulan} ${tahun}`,
      };
    }

    return {
      mulai: tglMulai || null,
      selesai: tglSelesai || null,
      suffixFile: `${tglMulai || "awal"}_sd_${tglSelesai || "akhir"}`,
      labelPeriode: `${tglMulai || "..."} s/d ${tglSelesai || "..."}`,
    };
  }

  function dalamRentang(
    tanggalStr: string | null | undefined,
    mulai: string | null,
    selesai: string | null
  ) {
    if (!mulai && !selesai) return true;
    if (!tanggalStr) return false;
    const tgl = tanggalStr.split("T")[0];
    if (mulai && tgl < mulai) return false;
    if (selesai && tgl > selesai) return false;
    return true;
  }

  function unduhCSV(
    filename: string,
    suffix: string,
    headers: string[],
    rows: (string | number | null | undefined)[][]
  ) {
    const escapeCell = (val: string | number | null | undefined) => {
      const str = val === null || val === undefined ? "" : String(val);
      return `"${str.replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;
    };

    const csvContent = [
      headers.map(escapeCell).join(","),
      ...rows.map((r) => r.map(escapeCell).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${filename}_${suffix}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  async function eksporSantri() {
    setDownloading("santri");
    setPesan("");
    setErrorMsg("");
    try {
      const { data, error } = await supabase
        .from("santri")
        .select("*")
        .order("nama_lengkap", { ascending: true });
      if (error) throw error;

      const headers = [
        "No",
        "Nama Lengkap",
        "NIS",
        "Jenis Kelamin",
        "Halaqah",
        "Status Wali",
      ];
      const rows = (data || []).map((s, i) => [
        i + 1,
        s.nama_lengkap || "-",
        s.nis || "-",
        s.jenis_kelamin || "-",
        s.halaqah || "-",
        s.wali_id ? "Terhubung" : "Belum Ada Wali",
      ]);

      const tgl = new Date().toISOString().split("T")[0];
      unduhCSV("Rekap_Data_Santri", tgl, headers, rows);
      setPesan(`Berhasil mengunduh ${rows.length} baris Data Santri.`);
    } catch (err: unknown) {
      setErrorMsg(
        "Gagal ekspor Data Santri: " +
          (err instanceof Error ? err.message : "Unknown error")
      );
    } finally {
      setDownloading(null);
    }
  }

  async function eksporSetoran() {
    setDownloading("setoran");
    setPesan("");
    setErrorMsg("");
    try {
      const { mulai, selesai, suffixFile, labelPeriode } = getRentangAktif();
      const { data, error } = await supabase
        .from("setoran")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;

      const filtered = (data || []).filter((item) => {
        const tgl = item.tanggal || item.created_at;
        return dalamRentang(tgl, mulai, selesai);
      });

      const headers = [
        "No",
        "Tanggal",
        "Nama Santri",
        "NIS",
        "Halaqah",
        "Jenis Setoran",
        "Surah",
        "Ayat",
        "Juz",
        "Halaman",
        "Kualitas / Nilai",
        "Catatan",
      ];
      const rows = filtered.map((item, i) => {
        const s = santriMap[item.santri_id] || {
          nama: "-",
          nis: "-",
          halaqah: "-",
        };
        const tgl =
          item.tanggal ||
          (item.created_at ? item.created_at.split("T")[0] : "-");
        return [
          i + 1,
          tgl,
          s.nama,
          s.nis,
          s.halaqah,
          item.jenis || item.kategori || "-",
          item.surah || "-",
          item.ayat || "-",
          item.juz || "-",
          item.halaman || "-",
          item.kualitas || item.nilai || "-",
          item.catatan || "-",
        ];
      });

      unduhCSV("Rekap_Setoran_Hafalan", suffixFile, headers, rows);
      setPesan(
        `Berhasil mengunduh ${rows.length} baris Rekap Setoran (${labelPeriode}).`
      );
    } catch (err: unknown) {
      setErrorMsg(
        "Gagal ekspor Setoran: " +
          (err instanceof Error ? err.message : "Unknown error")
      );
    } finally {
      setDownloading(null);
    }
  }

  async function eksporTasmi() {
    setDownloading("tasmi");
    setPesan("");
    setErrorMsg("");
    try {
      const { mulai, selesai, suffixFile, labelPeriode } = getRentangAktif();
      const { data, error } = await supabase
        .from("tasmi")
        .select("*")
        .order("tanggal", { ascending: false });
      if (error) throw error;

      const filtered = (data || []).filter((t) =>
        dalamRentang(t.tanggal, mulai, selesai)
      );

      const headers = [
        "No",
        "Tanggal",
        "Nama Santri",
        "Halaqah",
        "Kategori Sekali Duduk (Juz)",
        "Penguji",
        "Catatan",
      ];
      const rows = filtered.map((t, i) => {
        const s = santriMap[t.santri_id] || {
          nama: "-",
          nis: "-",
          halaqah: "-",
        };
        return [
          i + 1,
          t.tanggal || "-",
          s.nama,
          s.halaqah,
          `${t.kategori_juz} Juz`,
          t.penguji || "-",
          t.catatan || "-",
        ];
      });

      unduhCSV("Rekap_Tasmi_Sekali_Duduk", suffixFile, headers, rows);
      setPesan(
        `Berhasil mengunduh ${rows.length} baris Rekap Tasmi' (${labelPeriode}).`
      );
    } catch (err: unknown) {
      setErrorMsg(
        "Gagal ekspor Tasmi': " +
          (err instanceof Error ? err.message : "Unknown error")
      );
    } finally {
      setDownloading(null);
    }
  }

  async function eksporEvaluasi() {
    setDownloading("evaluasi");
    setPesan("");
    setErrorMsg("");
    try {
      const { mulai, selesai, suffixFile, labelPeriode } = getRentangAktif();
      const { data, error } = await supabase
        .from("evaluasi_bulanan")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;

      const filtered = (data || []).filter((ev) => {
        if (filterMode === "bulan" && bulanPilihan) {
          const [tahunStr, bulanStr] = bulanPilihan.split("-");
          const namaBulan = (
            NAMA_BULAN_ID[Number(bulanStr) - 1] || ""
          ).toLowerCase();
          const teksBulan = (ev.bulan || "").toLowerCase();
          const cocokTeks =
            teksBulan.includes(namaBulan) && teksBulan.includes(tahunStr);
          if (cocokTeks) return true;
        }
        return dalamRentang(ev.created_at, mulai, selesai);
      });

      const headers = [
        "No",
        "Bulan / Periode",
        "Nama Santri",
        "Halaqah",
        "Kendala Bulan Ini",
        "Alasan Tidak Capai Target",
      ];
      const rows = filtered.map((ev, i) => {
        const s = santriMap[ev.santri_id] || {
          nama: "-",
          nis: "-",
          halaqah: "-",
        };
        return [
          i + 1,
          ev.bulan || "-",
          s.nama,
          s.halaqah,
          ev.kendala || "-",
          ev.alasan_tidak_capai || "-",
        ];
      });

      unduhCSV("Rekap_Evaluasi_Bulanan", suffixFile, headers, rows);
      setPesan(
        `Berhasil mengunduh ${rows.length} baris Evaluasi Bulanan (${labelPeriode}).`
      );
    } catch (err: unknown) {
      setErrorMsg(
        "Gagal ekspor Evaluasi: " +
          (err instanceof Error ? err.message : "Unknown error")
      );
    } finally {
      setDownloading(null);
    }
  }

  async function eksporPelanggaran() {
    setDownloading("pelanggaran");
    setPesan("");
    setErrorMsg("");
    try {
      const { mulai, selesai, suffixFile, labelPeriode } = getRentangAktif();
      const { data, error } = await supabase
        .from("catatan_pelanggaran")
        .select("*")
        .order("tanggal", { ascending: false });
      if (error) throw error;

      const filtered = (data || []).filter((p) =>
        dalamRentang(p.tanggal, mulai, selesai)
      );

      const headers = [
        "No",
        "Tanggal",
        "Nama Santri",
        "Halaqah",
        "Jenis Pelanggaran",
        "Kronologi",
        "Tindak Lanjut",
        "Status",
      ];
      const rows = filtered.map((p, i) => {
        const s = santriMap[p.santri_id] || {
          nama: "-",
          nis: "-",
          halaqah: "-",
        };
        return [
          i + 1,
          p.tanggal || "-",
          s.nama,
          s.halaqah,
          p.jenis_pelanggaran || "-",
          p.kronologi || "-",
          p.tindak_lanjut || "-",
          p.status || "-",
        ];
      });

      unduhCSV("Rekap_Catatan_Pelanggaran", suffixFile, headers, rows);
      setPesan(
        `Berhasil mengunduh ${rows.length} baris Catatan Pelanggaran (${labelPeriode}).`
      );
    } catch (err: unknown) {
      setErrorMsg(
        "Gagal ekspor Pelanggaran: " +
          (err instanceof Error ? err.message : "Unknown error")
      );
    } finally {
      setDownloading(null);
    }
  }

  const daftarEkspor = [
    {
      id: "santri",
      judul: "Rekap Data Santri",
      deskripsi: "Semua daftar santri (tidak terpengaruh filter tanggal).",
      icon: Users,
      warna: "bg-teal-50 text-teal-600",
      aksi: eksporSantri,
    },
    {
      id: "setoran",
      judul: "Rekap Setoran Harian",
      deskripsi: "Riwayat setoran, surah, ayat, juz, halaman, dan nilai.",
      icon: BookOpen,
      warna: "bg-emerald-50 text-emerald-600",
      aksi: eksporSetoran,
    },
    {
      id: "tasmi",
      judul: "Rekap Tasmi' Sekali Duduk",
      deskripsi: "Kategori 1/5/10/20/30 juz, tanggal, penguji, dan catatan.",
      icon: Award,
      warna: "bg-amber-50 text-amber-600",
      aksi: eksporTasmi,
    },
    {
      id: "evaluasi",
      judul: "Rekap Evaluasi Bulanan",
      deskripsi: "Kendala bulanan dan alasan belum mencapai target.",
      icon: ClipboardList,
      warna: "bg-sky-50 text-sky-600",
      aksi: eksporEvaluasi,
    },
    {
      id: "pelanggaran",
      judul: "Rekap Catatan Pelanggaran",
      deskripsi: "Data privat kedisiplinan santri, kronologi, dan status.",
      icon: ShieldAlert,
      warna: "bg-rose-50 text-rose-600",
      aksi: eksporPelanggaran,
    },
  ];

  const { labelPeriode } = getRentangAktif();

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
            Ekspor Rekap Excel
          </h1>
          <p className="text-xs text-green-100">Unduh Data (.CSV untuk Excel)</p>
        </div>
      </header>

      <main className="mx-auto max-w-md space-y-4 px-4 pt-5">
        {/* Panel Filter Periode */}
        <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-emerald-600" />
            <h2 className="text-xs font-bold tracking-wider text-slate-700">
              FILTER PERIODE EKSPOR
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
            {(
              [
                { id: "bulan", label: "Per Bulan" },
                { id: "rentang", label: "Rentang Tgl" },
                { id: "semua", label: "Semua" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setFilterMode(m.id)}
                className={`rounded-lg py-2 text-[11px] font-bold transition ${
                  filterMode === m.id
                    ? "bg-[#15803d] text-white shadow-sm"
                    : "text-slate-600 hover:bg-white/60"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {filterMode === "bulan" && (
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                Pilih Bulan
              </label>
              <input
                type="month"
                value={bulanPilihan}
                onChange={(e) => setBulanPilihan(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          )}

          {filterMode === "rentang" && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Dari Tanggal
                </label>
                <input
                  type="date"
                  value={tglMulai}
                  onChange={(e) => setTglMulai(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Sampai Tanggal
                </label>
                <input
                  type="date"
                  value={tglSelesai}
                  onChange={(e) => setTglSelesai(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          <p className="rounded-lg bg-emerald-50 px-3 py-1.5 text-[11px] text-emerald-800">
            Periode aktif: <strong>{labelPeriode}</strong>
          </p>
        </section>

        <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800">
          <FileSpreadsheet className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <p>
            File yang diunduh berformat <strong>.csv</strong> dan bisa langsung
            dibuka rapi di <strong>Microsoft Excel</strong> maupun{" "}
            <strong>Google Sheets</strong>.
          </p>
        </div>

        {pesan && (
          <div className="rounded-xl border border-emerald-200 bg-white p-3 text-xs font-semibold text-emerald-700 shadow-sm">
            {pesan}
          </div>
        )}
        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {errorMsg}
          </div>
        )}

        <div className="space-y-3">
          {loading ? (
            <p className="py-8 text-center text-sm text-slate-400">
              Menyiapkan data ekspor...
            </p>
          ) : (
            daftarEkspor.map((item) => {
              const Icon = item.icon;
              const sedangProses = downloading === item.id;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${item.warna}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-800">
                        {item.judul}
                      </h3>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                        {item.deskripsi}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={item.aksi}
                    disabled={sedangProses}
                    className="flex shrink-0 items-center gap-1.5 rounded-xl bg-[#15803d] px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#166534] disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {sedangProses ? "..." : "Unduh"}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </main>

      <nav className="fixed right-0 bottom-0 left-0 z-30 border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-md grid-cols-5">
          <Link
            href="/admin"
            className="flex flex-col items-center py-2.5 text-slate-400"
          >
            <Home className="h-5 w-5" />
            <span className="mt-1 text-[10px]">Beranda</span>
          </Link>
          <Link
            href="/admin/setoran"
            className="flex flex-col items-center py-2.5 text-slate-400"
          >
            <FileEdit className="h-5 w-5" />
            <span className="mt-1 text-[10px]">Input Setoran</span>
          </Link>
          <Link
            href="/admin/santri"
            className="flex flex-col items-center py-2.5 text-slate-400"
          >
            <Users className="h-5 w-5" />
            <span className="mt-1 text-[10px]">Data Santri</span>
          </Link>
          <Link
            href="/admin/kelas"
            className="flex flex-col items-center py-2.5 text-slate-400"
          >
            <LayoutGrid className="h-5 w-5" />
            <span className="mt-1 text-[10px]">Data Kelas</span>
          </Link>
          <Link
            href="/admin/riwayat"
            className="flex flex-col items-center py-2.5 text-slate-400"
          >
            <History className="h-5 w-5" />
            <span className="mt-1 text-[10px]">Riwayat</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}