"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  User,
  LogOut,
  BookOpen,
  Calendar,
  Award,
  CheckCircle2,
  Printer,
} from "lucide-react";

interface Santri {
  id: string;
  nama_lengkap?: string;
  nama?: string;
  nis?: string;
  kelas?: string;
  halaqah?: string;
}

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
}

export default function WaliDashboardPage() {
  const router = useRouter();
  const [namaWali, setNamaWali] = useState("Wali Santri");
  const [santri, setSantri] = useState<Santri | null>(null);
  const [riwayat, setRiwayat] = useState<SetoranItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadWaliData() {
      setLoading(true);
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          router.replace("/login");
          return;
        }

        // 1. Ambil profil wali
        const { data: profile } = await supabase
          .from("profiles")
          .select("nama_lengkap, role")
          .eq("id", user.id)
          .single();

        if (profile?.nama_lengkap) {
          setNamaWali(profile.nama_lengkap);
        }

        // 2. Cari data santri yang terhubung dengan wali_id
        const { data: dataSantri } = await supabase
          .from("santri")
          .select("*")
          .eq("wali_id", user.id)
          .limit(1)
          .maybeSingle();

        if (dataSantri) {
          setSantri(dataSantri as Santri);

          // 3. Ambil riwayat setoran santri tersebut
          const { data: dataSetoran } = await supabase
            .from("setoran")
            .select("*")
            .eq("santri_id", dataSantri.id)
            .order("created_at", { ascending: false })
            .limit(30);

          if (dataSetoran) {
            setRiwayat(dataSetoran as SetoranItem[]);
          }
        }
      } catch (err) {
        console.error("Gagal memuat portal wali:", err);
      } finally {
        setLoading(false);
      }
    }

    loadWaliData();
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
      });
    } catch {
      return tgl;
    }
  }

  const totalSetoran = riwayat.length;
  const totalMumtaz = riwayat.filter(
    (r) =>
      (r.kualitas || r.nilai || "").toLowerCase().includes("mumtaz") ||
      (r.kualitas || r.nilai || "").toLowerCase().includes("muntaz")
  ).length;

  return (
    <div className="min-h-screen bg-[#f4f7f6] pb-10">
      {/* Header Hijau */}
      <header className="sticky top-0 z-20 flex items-center justify-between bg-[#15803d] px-4 py-3 text-white shadow-sm print:hidden">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
            <User className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight">
              Portal Wali Santri
            </h1>
            <p className="text-xs text-green-100">{namaWali}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            title="Cetak Laporan"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 hover:bg-white/25"
          >
            <Printer className="h-4 w-4 text-white" />
          </button>
          <button
            onClick={handleLogout}
            title="Keluar"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 hover:bg-white/25"
          >
            <LogOut className="h-5 w-5 text-white" />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-md space-y-5 px-4 pt-5">
        {loading ? (
          <p className="py-12 text-center text-sm text-slate-400">
            Memuat data santri...
          </p>
        ) : !santri ? (
          <div className="rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-100">
            <User className="mx-auto mb-2 h-10 w-10 text-slate-300" />
            <h2 className="text-sm font-bold text-slate-700">
              Data Santri Belum Terhubung
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Akun wali Anda belum dihubungkan ke data santri. Silakan hubungi
              Admin/Asatidz.
            </p>
          </div>
        ) : (
          <>
            {/* Kartu Profil Santri */}
            <section className="rounded-2xl bg-gradient-to-br from-[#166534] via-[#15803d] to-[#22c55e] p-5 text-white shadow-md">
              <p className="text-[11px] font-semibold tracking-wider text-green-100">
                PERKEMBANGAN HAFALAN
              </p>
              <h2 className="mt-1 text-xl font-extrabold">
                {santri.nama_lengkap || santri.nama || "Santri"}
              </h2>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                {santri.nis && (
                  <span className="rounded-lg bg-white/20 px-2.5 py-1">
                    NIS: {santri.nis}
                  </span>
                )}
                {(santri.halaqah || santri.kelas) && (
                  <span className="rounded-lg bg-white/20 px-2.5 py-1">
                    {santri.halaqah || santri.kelas}
                  </span>
                )}
              </div>
            </section>

            {/* Ringkasan Statistik */}
            <section className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-lg font-extrabold text-slate-800">
                    {totalSetoran}
                  </p>
                  <p className="text-[10px] font-semibold text-slate-400">
                    TOTAL SETORAN
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-lg font-extrabold text-slate-800">
                    {totalMumtaz}
                  </p>
                  <p className="text-[10px] font-semibold text-slate-400">
                    NILAI MUMTAZ
                  </p>
                </div>
              </div>
            </section>

            {/* Riwayat Setoran */}
            <section>
              <div className="mb-3 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <h3 className="text-xs font-bold tracking-wider text-slate-600">
                  RIWAYAT SETORAN TERBARU
                </h3>
              </div>

              <div className="space-y-3">
                {riwayat.length === 0 ? (
                  <div className="rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-100">
                    <p className="text-xs text-slate-500">
                      Belum ada catatan setoran untuk santri ini.
                    </p>
                  </div>
                ) : (
                  riwayat.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-slate-800">
                            {item.surah || "-"}{" "}
                            {item.ayat ? `Ayat ${item.ayat}` : ""}
                          </p>
                          <p className="text-xs font-medium text-emerald-700">
                            {item.jenis || item.kategori || "Setoran Hafalan"}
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

                      <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>
                          {formatTanggal(item.created_at || item.tanggal)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}