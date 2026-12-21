"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  User,
  UserPlus,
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
} from "lucide-react";

interface Profile {
  id: string;
  nama_lengkap: string | null;
  role: string | null;
  no_hp: string | null;
}

interface SantriOption {
  id: string;
  nama_lengkap?: string;
  nama?: string;
  nis?: string;
  wali_id?: string | null;
}

export default function AdminAsatidzPage() {
  const router = useRouter();
  const [namaAdmin, setNamaAdmin] = useState("Admin Pusat");
  const [listProfiles, setListProfiles] = useState<Profile[]>([]);
  const [listSantri, setListSantri] = useState<SantriOption[]>([]);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState<"semua" | "admin" | "wali">("semua");
  const [loading, setLoading] = useState(true);

  // State modal tambah akun (admin atau wali)
  const [showModal, setShowModal] = useState(false);
  const [modalRole, setModalRole] = useState<"admin" | "wali">("admin");
  const [namaBaru, setNamaBaru] = useState("");
  const [emailBaru, setEmailBaru] = useState("");
  const [passwordBaru, setPasswordBaru] = useState("");
  const [noHpBaru, setNoHpBaru] = useState("");
  const [selectedSantriId, setSelectedSantriId] = useState("");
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

      const { data: me } = await supabase
        .from("profiles")
        .select("nama_lengkap")
        .eq("id", user.id)
        .single();

      if (me?.nama_lengkap) setNamaAdmin(me.nama_lengkap);

      // Ambil semua akun (admin & wali)
      const { data: profilesData, error } = await supabase
        .from("profiles")
        .select("id, nama_lengkap, role, no_hp")
        .order("nama_lengkap", { ascending: true });

      if (!error && profilesData) {
        setListProfiles(profilesData);
      }

      // Ambil daftar santri untuk dropdown hubungkan wali
      const { data: santriData } = await supabase
        .from("santri")
        .select("id, nama_lengkap, nama, nis, wali_id")
        .order("nama_lengkap", { ascending: true });

      if (santriData) {
        setListSantri(santriData as SantriOption[]);
      }
    } catch (err) {
      console.error("Gagal memuat data akun:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [router]);

  function openModal(role: "admin" | "wali") {
    setModalRole(role);
    setErrorMsg("");
    setPesan("");
    setNamaBaru("");
    setEmailBaru("");
    setPasswordBaru("");
    setNoHpBaru("");
    setSelectedSantriId("");
    setShowModal(true);
  }

  async function handleTambahAkun(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    setPesan("");

    try {
      // 1. Buat akun login di Supabase Auth
      const { data: signUpData, error: signUpError } =
        await supabase.auth.signUp({
          email: emailBaru.trim(),
          password: passwordBaru,
        });

      if (signUpError || !signUpData.user) {
        setErrorMsg(
          signUpError?.message ||
            "Gagal membuat akun auth. Pastikan email belum terdaftar."
        );
        setSaving(false);
        return;
      }

      const newUserId = signUpData.user.id;

      // 2. Simpan ke tabel profiles dengan role sesuai modal ('admin' atau 'wali')
      const { error: profileError } = await supabase.from("profiles").insert([
        {
          id: newUserId,
          nama_lengkap: namaBaru.trim(),
          role: modalRole,
          no_hp: noHpBaru.trim() || null,
        },
      ]);

      if (profileError) {
        setErrorMsg(
          "Akun Auth dibuat, tetapi gagal simpan ke tabel profiles: " +
            profileError.message
        );
        setSaving(false);
        return;
      }

      // 3. Jika menambah wali dan santri dipilih, langsung hubungkan wali_id di tabel santri
      if (modalRole === "wali" && selectedSantriId) {
        const { error: santriError } = await supabase
          .from("santri")
          .update({ wali_id: newUserId })
          .eq("id", selectedSantriId);

        if (santriError) {
          setErrorMsg(
            "Akun wali berhasil dibuat, namun gagal menghubungkan ke santri: " +
              santriError.message
          );
          setSaving(false);
          await loadData();
          return;
        }
      }

      setPesan(
        modalRole === "admin"
          ? "Akun Admin / Ustadz baru berhasil ditambahkan!"
          : selectedSantriId
          ? "Akun Wali baru berhasil ditambahkan dan langsung terhubung ke santri!"
          : "Akun Wali baru berhasil ditambahkan!"
      );
      setShowModal(false);
      await loadData();
    } catch {
      setErrorMsg("Terjadi kesalahan saat menyimpan data.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  const filtered = listProfiles.filter((item) => {
    const q = search.toLowerCase();
    const roleStr = (item.role || "").toLowerCase();
    const matchRole =
      filterRole === "semua" ? true : roleStr === filterRole;
    const matchSearch =
      (item.nama_lengkap || "").toLowerCase().includes(q) ||
      roleStr.includes(q) ||
      (item.no_hp || "").toLowerCase().includes(q);
    return matchRole && matchSearch;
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
              Asatidz &amp; Wali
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
        {/* Dua Tombol Tambah: Admin & Wali */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => openModal("admin")}
            className="flex items-center justify-center gap-1.5 rounded-2xl bg-[#4f46e5] px-3 py-3.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#4338ca]"
          >
            <Plus className="h-4 w-4" />
            Tambah Admin
          </button>

          <button
            onClick={() => openModal("wali")}
            className="flex items-center justify-center gap-1.5 rounded-2xl bg-[#059669] px-3 py-3.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#047857]"
          >
            <UserPlus className="h-4 w-4" />
            Tambah Wali
          </button>
        </div>

        {pesan && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-700">
            {pesan}
          </div>
        )}

        {/* Filter Tab Role */}
        <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-100">
          {(["semua", "admin", "wali"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilterRole(tab)}
              className={`rounded-xl py-2 text-xs font-bold capitalize transition ${
                filterRole === tab
                  ? "bg-[#15803d] text-white"
                  : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              {tab === "semua" ? "Semua" : tab === "admin" ? "Admin" : "Wali"}
            </button>
          ))}
        </div>

        {/* Kolom Pencarian */}
        <div className="relative">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama atau no. HP..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-2xl bg-white py-3 pr-4 pl-10 text-sm text-slate-700 shadow-sm ring-1 ring-slate-200 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
          />
        </div>

        {/* Daftar Asatidz / Admin & Wali */}
        <div className="space-y-3">
          {loading ? (
            <p className="py-8 text-center text-sm text-slate-400">
              Memuat data akun...
            </p>
          ) : filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              Belum ada data akun.
            </p>
          ) : (
            filtered.map((item) => {
              const isWali = (item.role || "").toLowerCase() === "wali";
              return (
                <div
                  key={item.id}
                  className="flex items-center gap-3.5 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100"
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                      isWali
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-indigo-50 text-indigo-600"
                    }`}
                  >
                    <User className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-bold text-slate-800">
                      {item.nama_lengkap || "Tanpa Nama"}
                    </h3>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${
                          isWali
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-indigo-50 text-indigo-700"
                        }`}
                      >
                        {item.role || "admin"}
                      </span>
                      {item.no_hp && <span>{item.no_hp}</span>}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>

      {/* Modal Tambah Akun (Admin / Wali) */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-800">
                {modalRole === "admin"
                  ? "Tambah Admin / Ustadz"
                  : "Tambah Akun Wali Santri"}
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

            <form onSubmit={handleTambahAkun} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={namaBaru}
                  onChange={(e) => setNamaBaru(e.target.value)}
                  placeholder={
                    modalRole === "admin"
                      ? "Contoh: Ustadz Ahmad"
                      : "Contoh: Ayah Aileen"
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Email Login
                </label>
                <input
                  type="email"
                  required
                  value={emailBaru}
                  onChange={(e) => setEmailBaru(e.target.value)}
                  placeholder={
                    modalRole === "admin" ? "ustadz@email.com" : "wali@email.com"
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Password (min. 6 karakter)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={passwordBaru}
                  onChange={(e) => setPasswordBaru(e.target.value)}
                  placeholder="••••••"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  No. HP (Opsional)
                </label>
                <input
                  type="text"
                  value={noHpBaru}
                  onChange={(e) => setNoHpBaru(e.target.value)}
                  placeholder="0812..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              {modalRole === "wali" && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Hubungkan ke Santri (Opsional)
                  </label>
                  <select
                    value={selectedSantriId}
                    onChange={(e) => setSelectedSantriId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    <option value="">-- Pilih Santri --</option>
                    {listSantri.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nama_lengkap || s.nama || "Santri"}
                        {s.nis ? ` (${s.nis})` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <button
                type="submit"
                disabled={saving}
                className={`mt-2 w-full rounded-xl py-2.5 text-sm font-bold text-white transition disabled:opacity-50 ${
                  modalRole === "admin"
                    ? "bg-[#4f46e5] hover:bg-[#4338ca]"
                    : "bg-[#059669] hover:bg-[#047857]"
                }`}
              >
                {saving
                  ? "Menyimpan..."
                  : modalRole === "admin"
                  ? "Simpan Akun Admin"
                  : "Simpan Akun Wali"}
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