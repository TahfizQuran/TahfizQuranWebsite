"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  ArrowLeft,
  Award,
  ClipboardList,
  Download,
  FileEdit,
  FileSpreadsheet,
  History,
  Home,
  LayoutGrid,
  LogOut,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
  Upload,
  User,
  Users,
  X,
} from "lucide-react";

interface Santri {
  id: string;
  nama_lengkap: string;
  nis: string | null;
  halaqah: string | null;
  jenis_kelamin: string | null;
  no_wa_ortu: string | null;
  wali_id: string | null;
}

interface HalaqahOption {
  id: string;
  nama_halaqah: string;
}

interface SantriImportRow {
  nama_lengkap: string;
  nis: string | null;
  jenis_kelamin: string | null;
  halaqah: string | null;
  no_wa_ortu: string | null;
}

export default function AdminSantriPage() {
  const router = useRouter();
  const [namaAdmin, setNamaAdmin] = useState("Admin Pusat");
  const [listSantri, setListSantri] = useState<Santri[]>([]);
  const [listHalaqah, setListHalaqah] = useState<HalaqahOption[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // State Modal Tambah Santri Satu per Satu
  const [showModal, setShowModal] = useState(false);
  const [namaBaru, setNamaBaru] = useState("");
  const [nisBaru, setNisBaru] = useState("");
  const [waBaru, setWaBaru] = useState("");
  const [halaqahBaru, setHalaqahBaru] = useState("");
  const [jkBaru, setJkBaru] = useState("Laki-laki");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [pesan, setPesan] = useState("");

  // State Modal Import Kolektif
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkRows, setBulkRows] = useState<SantriImportRow[]>([]);
  const [bulkFileName, setBulkFileName] = useState("");
  const [bulkError, setBulkError] = useState("");
  const [bulkSaving, setBulkSaving] = useState(false);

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

      const { data: santriData, error } = await supabase
        .from("santri")
        .select(
          "id, nama_lengkap, nis, halaqah, jenis_kelamin, no_wa_ortu, wali_id"
        )
        .order("nama_lengkap", { ascending: true });

      if (!error && santriData) {
        setListSantri(santriData as Santri[]);
      }

      const { data: halaqahData } = await supabase
        .from("halaqah")
        .select("id, nama_halaqah")
        .order("nama_halaqah", { ascending: true });

      if (halaqahData) {
        setListHalaqah(halaqahData as HalaqahOption[]);
      }
    } catch (err) {
      console.error("Gagal memuat data santri:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [router]);

  function openTambahModal() {
    setNamaBaru("");
    setNisBaru("");
    setWaBaru("");
    setHalaqahBaru(listHalaqah[0]?.nama_halaqah || "");
    setJkBaru("Laki-laki");
    setErrorMsg("");
    setShowModal(true);
  }

  function openBulkModal() {
    setBulkRows([]);
    setBulkFileName("");
    setBulkError("");
    setShowBulkModal(true);
  }

  async function handleTambahSantri(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    setPesan("");

    try {
      const { error } = await supabase.from("santri").insert([
        {
          nama_lengkap: namaBaru.trim(),
          nis: nisBaru.trim() || null,
          jenis_kelamin: jkBaru || null,
          halaqah: halaqahBaru || null,
          no_wa_ortu: waBaru.trim(),
        },
      ]);

      if (error) {
        setErrorMsg("Gagal menambah santri: " + error.message);
        setSaving(false);
        return;
      }

      setPesan("Data santri baru berhasil ditambahkan!");
      setShowModal(false);
      await loadData();
    } catch {
      setErrorMsg("Terjadi kesalahan saat menyimpan data.");
    } finally {
      setSaving(false);
    }
  }

  // Unduh file template CSV untuk Excel
  function handleUnduhTemplate() {
    const contohHalaqah = listHalaqah[0]?.nama_halaqah || "Halaqah A";
    const headers = [
      "nama_lengkap",
      "nis",
      "jenis_kelamin",
      "halaqah",
      "no_wa_ortu",
    ];
    const contohRows = [
      ["Ahmad Fauzi", "20260010", "Laki-laki", contohHalaqah, "081234567890"],
      ["Siti Aisyah", "20260011", "Perempuan", contohHalaqah, "081298765432"],
    ];

    const escapeCell = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const csvContent = [
      headers.map(escapeCell).join(","),
      ...contohRows.map((r) => r.map(escapeCell).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "Template_Import_Santri.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function parseCsvLine(line: string, delimiter: string): string[] {
    const result: string[] = [];
    let current = "";
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === delimiter && !inQuotes) {
        result.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result;
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setBulkError("");
    setBulkRows([]);
    setBulkFileName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const rawText = String(event.target?.result || "").replace(/^\uFEFF/, "");
        const lines = rawText
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter((l) => l.length > 0);

        if (lines.length < 2) {
          setBulkError(
            "File CSV kosong atau hanya berisi judul kolom. Pastikan minimal ada 1 baris data santri."
          );
          return;
        }

        const headerLine = lines[0];
        const delimiter = headerLine.includes(";") ? ";" : ",";

        const parsed: SantriImportRow[] = [];
        for (let i = 1; i < lines.length; i++) {
          const cols = parseCsvLine(lines[i], delimiter);
          const nama = (cols[0] || "").trim();
          if (!nama) continue;

          parsed.push({
            nama_lengkap: nama,
            nis: cols[1]?.trim() || null,
            jenis_kelamin: cols[2]?.trim() || "Laki-laki",
            halaqah: cols[3]?.trim() || null,
            no_wa_ortu: cols[4]?.trim() || "-",
          });
        }

        if (parsed.length === 0) {
          setBulkError("Tidak ada baris data santri yang valid ditemukan.");
          return;
        }

        setBulkRows(parsed);
      } catch {
        setBulkError("Gagal membaca file CSV. Pastikan format file benar.");
      }
    };
    reader.readAsText(file, "UTF-8");
  }

  async function handleSimpanKolektif() {
    if (bulkRows.length === 0) return;
    setBulkSaving(true);
    setBulkError("");
    setPesan("");

    try {
      const { error } = await supabase.from("santri").insert(bulkRows);
      if (error) {
        setBulkError("Gagal mengimpor data: " + error.message);
        setBulkSaving(false);
        return;
      }

      setPesan(`Berhasil menambahkan ${bulkRows.length} santri secara kolektif!`);
      setShowBulkModal(false);
      setBulkRows([]);
      await loadData();
    } catch {
      setBulkError("Terjadi kesalahan saat menyimpan data kolektif.");
    } finally {
      setBulkSaving(false);
    }
  }

  async function handleHapus(id: string, nama: string) {
    if (!confirm(`Yakin ingin menghapus data santri "${nama}"?`)) return;
    await supabase.from("santri").delete().eq("id", id);
    setPesan(`Data santri "${nama}" berhasil dihapus.`);
    await loadData();
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  const filtered = listSantri.filter((s) => {
    const q = search.toLowerCase();
    return (
      (s.nama_lengkap || "").toLowerCase().includes(q) ||
      (s.nis || "").toLowerCase().includes(q) ||
      (s.halaqah || "").toLowerCase().includes(q) ||
      (s.no_wa_ortu || "").toLowerCase().includes(q)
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
            <h1 className="text-base font-bold leading-tight">Data Santri</h1>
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
        {/* Dua Tombol Berdampingan: Tambah Satu per Satu & Kolektif */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={openTambahModal}
            className="flex items-center justify-center gap-1.5 rounded-2xl bg-[#15803d] px-3 py-3.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#166534]"
          >
            <Plus className="h-4 w-4 shrink-0" />
            Tambah Santri Baru
          </button>

          <button
            onClick={openBulkModal}
            className="flex items-center justify-center gap-1.5 rounded-2xl border border-emerald-600 bg-white px-3 py-3.5 text-xs font-bold text-[#15803d] shadow-sm transition hover:bg-emerald-50"
          >
            <FileSpreadsheet className="h-4 w-4 shrink-0" />
            Tambah Kolektif
          </button>
        </div>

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
            placeholder="Cari nama santri, NIS, WA, atau halaqah..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-2xl bg-white py-3 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm ring-1 ring-slate-200 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
          />
        </div>

        {/* Daftar Kartu Santri */}
        <div className="space-y-3">
          {loading ? (
            <p className="py-8 text-center text-sm text-slate-400">
              Memuat data santri...
            </p>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-100">
              <Users className="mx-auto mb-2 h-8 w-8 text-slate-300" />
              <p className="text-sm text-slate-500">Belum ada data santri.</p>
            </div>
          ) : (
            filtered.map((santri) => (
              <div
                key={santri.id}
                className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                      <User className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-slate-800">
                        {santri.nama_lengkap}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {santri.nis ? `NIS: ${santri.nis}` : "NIS: -"}
                        {santri.halaqah ? ` • ${santri.halaqah}` : ""}
                      </p>
                      {santri.no_wa_ortu && santri.no_wa_ortu !== "-" && (
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          WA Ortu: {santri.no_wa_ortu}
                        </p>
                      )}
                      <span
                        className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          santri.wali_id
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {santri.wali_id ? "Wali Terhubung" : "Belum Ada Wali"}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleHapus(santri.id, santri.nama_lengkap)}
                    title="Hapus santri"
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* 3 Tombol Pintasan Cepat per Santri */}
                <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
                  <Link
                    href={`/admin/piagam?santri_id=${santri.id}`}
                    className="flex items-center justify-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-2 py-2 text-[11px] font-bold text-amber-700 transition hover:bg-amber-100"
                  >
                    <Award className="h-3.5 w-3.5 shrink-0" />
                    Sertifikat
                  </Link>

                  <Link
                    href={`/admin/laporan?santri_id=${santri.id}`}
                    className="flex items-center justify-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2 py-2 text-[11px] font-bold text-emerald-700 transition hover:bg-emerald-100"
                  >
                    <ClipboardList className="h-3.5 w-3.5 shrink-0" />
                    Tasmi&apos;/Eval
                  </Link>

                  <Link
                    href={`/admin/pelanggaran?santri_id=${santri.id}`}
                    className="flex items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2 py-2 text-[11px] font-bold text-rose-700 transition hover:bg-rose-100"
                  >
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                    Privat
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Modal Tambah Santri Satu per Satu */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-800">
                Tambah Santri Baru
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

            <form onSubmit={handleTambahSantri} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={namaBaru}
                  onChange={(e) => setNamaBaru(e.target.value)}
                  placeholder="Contoh: Aileen Nora Farzana"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  NIS
                </label>
                <input
                  type="text"
                  value={nisBaru}
                  onChange={(e) => setNisBaru(e.target.value)}
                  placeholder="Contoh: 20260002"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Nomor WA Orang Tua
                </label>
                <input
                  type="tel"
                  required
                  value={waBaru}
                  onChange={(e) => setWaBaru(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Jenis Kelamin
                </label>
                <select
                  value={jkBaru}
                  onChange={(e) => setJkBaru(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option value="Laki-laki">Laki-laki</option>
                  <option value="Perempuan">Perempuan</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Kelompok Halaqah
                </label>
                <select
                  value={halaqahBaru}
                  onChange={(e) => setHalaqahBaru(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option value="">-- Pilih Halaqah --</option>
                  {listHalaqah.map((h) => (
                    <option key={h.id} value={h.nama_halaqah}>
                      {h.nama_halaqah}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="mt-2 w-full rounded-xl bg-[#15803d] py-2.5 text-sm font-bold text-white transition hover:bg-[#166534] disabled:opacity-50"
              >
                {saving ? "Menyimpan..." : "Simpan Data Santri"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tambah Santri Kolektif (Upload CSV Template) */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
                <h2 className="text-base font-bold text-slate-800">
                  Tambah Santri Kolektif
                </h2>
              </div>
              <button
                onClick={() => setShowBulkModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3">
              {/* Langkah 1: Unduh Template */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900">
                <p className="font-bold">1. Unduh Template CSV</p>
                <p className="mt-0.5 text-[11px] text-emerald-800">
                  Isi kolom{" "}
                  <strong>
                    nama_lengkap, nis, jenis_kelamin, halaqah, no_wa_ortu
                  </strong>{" "}
                  di Excel/Google Sheets, lalu simpan sebagai{" "}
                  <strong>.CSV</strong>.
                </p>
                <button
                  type="button"
                  onClick={handleUnduhTemplate}
                  className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#15803d] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#166534]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Unduh Template CSV
                </button>
              </div>

              {/* Langkah 2: Upload File */}
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center">
                <p className="mb-2 text-xs font-bold text-slate-700">
                  2. Upload File CSV yang Sudah Diisi
                </p>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-100">
                  <Upload className="h-4 w-4 text-emerald-600" />
                  <span>{bulkFileName || "Pilih File CSV"}</span>
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              {bulkError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
                  {bulkError}
                </div>
              )}

              {/* Preview Data yang Akan Diimport */}
              {bulkRows.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-700">
                    Preview Data ({bulkRows.length} santri siap disimpan):
                  </p>
                  <div className="max-h-44 overflow-y-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-[11px]">
                      <thead className="sticky top-0 bg-slate-100 text-slate-600">
                        <tr>
                          <th className="px-2.5 py-1.5">Nama</th>
                          <th className="px-2.5 py-1.5">Halaqah</th>
                          <th className="px-2.5 py-1.5">WA Ortu</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {bulkRows.map((row, idx) => (
                          <tr key={idx}>
                            <td className="px-2.5 py-1.5 font-semibold text-slate-800">
                              {row.nama_lengkap}
                            </td>
                            <td className="px-2.5 py-1.5 text-slate-500">
                              {row.halaqah || "-"}
                            </td>
                            <td className="px-2.5 py-1.5 text-slate-500">
                              {row.no_wa_ortu || "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <button
                    type="button"
                    disabled={bulkSaving}
                    onClick={handleSimpanKolektif}
                    className="w-full rounded-xl bg-[#15803d] py-2.5 text-sm font-bold text-white transition hover:bg-[#166534] disabled:opacity-50"
                  >
                    {bulkSaving
                      ? "Menyimpan Semua Santri..."
                      : `Simpan ${bulkRows.length} Santri Sekaligus`}
                  </button>
                </div>
              )}
            </div>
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
            className="flex flex-col items-center justify-center py-2.5 text-[#15803d]"
          >
            <Users className="h-5 w-5" />
            <span className="mt-1 text-[10px] font-bold">Data Santri</span>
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