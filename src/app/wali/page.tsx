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
  ClipboardList,
  ShieldAlert,
  Megaphone,
  HeartHandshake,
  Printer,
} from "lucide-react";

interface Santri {
  id: string;
  nama_lengkap?: string;
  nis?: string;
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
  juz?: number | null;
  halaman?: number | null;
  kualitas?: string;
  nilai?: string;
  catatan?: string;
}

interface TasmiItem {
  id: string;
  kategori_juz: number;
  tanggal: string;
  penguji: string | null;
  catatan: string | null;
}

interface EvaluasiItem {
  id: string;
  bulan: string;
  kendala: string | null;
  alasan_tidak_capai: string | null;
}

interface PelanggaranItem {
  id: string;
  tanggal: string;
  jenis_pelanggaran: string;
  kronologi: string | null;
  tindak_lanjut: string | null;
  status: string;
}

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

export default function WaliDashboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"hafalan" | "evaluasi" | "privat" | "info">(
    "hafalan"
  );
  const [namaWali, setNamaWali] = useState("Wali Santri");
  const [santri, setSantri] = useState<Santri | null>(null);
  const [riwayat, setRiwayat] = useState<SetoranItem[]>([]);
  const [tasmiList, setTasmiList] = useState<TasmiItem[]>([]);
  const [evaluasiList, setEvaluasiList] = useState<EvaluasiItem[]>([]);
  const [pelanggaranList, setPelanggaranList] = useState<PelanggaranItem[]>([]);
  const [infoList, setInfoList] = useState<InfoItem[]>([]);
  const [parentingList, setParentingList] = useState<ParentingItem[]>([]);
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

        const { data: profile } = await supabase
          .from("profiles")
          .select("nama_lengkap")
          .eq("id", user.id)
          .single();

        if (profile?.nama_lengkap) setNamaWali(profile.nama_lengkap);

        // Ambil informasi pondok & catatan parenting (berlaku untuk semua wali)
        const { data: iData } = await supabase
          .from("informasi_pondok")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(10);
        if (iData) setInfoList(iData as InfoItem[]);

        const { data: prData } = await supabase
          .from("catatan_parenting")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(10);
        if (prData) setParentingList(prData as ParentingItem[]);

        // Cari santri yang terhubung dengan wali_id
        const { data: dataSantri } = await supabase
          .from("santri")
          .select("*")
          .eq("wali_id", user.id)
          .limit(1)
          .maybeSingle();

        if (dataSantri) {
          setSantri(dataSantri as Santri);

          const [setoranRes, tasmiRes, evalRes, pelanggaranRes] =
            await Promise.all([
              supabase
                .from("setoran")
                .select("*")
                .eq("santri_id", dataSantri.id)
                .order("created_at", { ascending: false })
                .limit(30),
              supabase
                .from("tasmi")
                .select("*")
                .eq("santri_id", dataSantri.id)
                .order("tanggal", { ascending: false }),
              supabase
                .from("evaluasi_bulanan")
                .select("*")
                .eq("santri_id", dataSantri.id)
                .order("created_at", { ascending: false }),
              supabase
                .from("catatan_pelanggaran")
                .select("*")
                .eq("santri_id", dataSantri.id)
                .order("tanggal", { ascending: false }),
            ]);

          if (setoranRes.data) setRiwayat(setoranRes.data as SetoranItem[]);
          if (tasmiRes.data) setTasmiList(tasmiRes.data as TasmiItem[]);
          if (evalRes.data) setEvaluasiList(evalRes.data as EvaluasiItem[]);
          if (pelanggaranRes.data)
            setPelanggaranList(pelanggaranRes.data as PelanggaranItem[]);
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

  const setoranTerbaru = riwayat[0];
  const hitungTasmi = (juz: number) =>
    tasmiList.filter((t) => t.kategori_juz === juz).length;

  return (
    <div className="min-h-screen bg-[#f4f7f6] pb-12">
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

      <main className="mx-auto max-w-md space-y-4 px-4 pt-5">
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
                {santri.nama_lengkap || "Santri"}
              </h2>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                {santri.nis && (
                  <span className="rounded-lg bg-white/20 px-2.5 py-1">
                    NIS: {santri.nis}
                  </span>
                )}
                {santri.halaqah && (
                  <span className="rounded-lg bg-white/20 px-2.5 py-1">
                    {santri.halaqah}
                  </span>
                )}
              </div>
              {setoranTerbaru && (setoranTerbaru.juz || setoranTerbaru.halaman) && (
                <div className="mt-3 rounded-xl bg-black/15 px-3 py-2 text-xs">
                  Posisi Setoran Terakhir:{" "}
                  <strong>
                    {setoranTerbaru.juz ? `Juz ${setoranTerbaru.juz}` : ""}
                    {setoranTerbaru.juz && setoranTerbaru.halaman ? " • " : ""}
                    {setoranTerbaru.halaman
                      ? `Hal. ${setoranTerbaru.halaman}`
                      : ""}
                  </strong>
                </div>
              )}
            </section>

            {/* Navigasi 4 Tab */}
            <div className="grid grid-cols-4 gap-1 rounded-2xl bg-white p-1 shadow-sm ring-1 ring-slate-100 print:hidden">
              {(
                [
                  { id: "hafalan", label: "Hafalan", icon: BookOpen },
                  { id: "evaluasi", label: "Evaluasi", icon: ClipboardList },
                  { id: "privat", label: "Privat", icon: ShieldAlert },
                  { id: "info", label: "Info", icon: Megaphone },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setTab(item.id)}
                    className={`flex flex-col items-center gap-1 rounded-xl py-2 text-[10px] font-bold transition ${
                      active
                        ? "bg-[#15803d] text-white"
                        : "text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* TAB 1: HAFALAN & TASMI' */}
            {tab === "hafalan" && (
              <div className="space-y-4">
                <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
                  <div className="mb-3 flex items-center gap-2">
                    <Award className="h-4 w-4 text-amber-600" />
                    <h3 className="text-xs font-bold tracking-wider text-slate-600">
                      TASMI&apos; SEKALI DUDUK
                    </h3>
                  </div>
                  <div className="grid grid-cols-5 gap-2 text-center">
                    {[1, 5, 10, 20, 30].map((j) => (
                      <div
                        key={j}
                        className="rounded-xl bg-amber-50/70 py-2.5 ring-1 ring-amber-100"
                      >
                        <p className="text-base font-extrabold text-amber-700">
                          {hitungTasmi(j)}x
                        </p>
                        <p className="text-[10px] font-bold text-slate-500">
                          {j} Juz
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="space-y-2.5">
                  <h3 className="text-xs font-bold tracking-wider text-slate-500">
                    RIWAYAT SETORAN TERBARU
                  </h3>
                  {riwayat.length === 0 ? (
                    <div className="rounded-2xl bg-white p-6 text-center text-xs text-slate-500 shadow-sm ring-1 ring-slate-100">
                      Belum ada catatan setoran.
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
                              {item.juz ? ` • Juz ${item.juz}` : ""}
                              {item.halaman ? ` • Hal. ${item.halaman}` : ""}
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
                </section>
              </div>
            )}

            {/* TAB 2: EVALUASI BULANAN */}
            {tab === "evaluasi" && (
              <section className="space-y-2.5">
                <h3 className="text-xs font-bold tracking-wider text-slate-500">
                  EVALUASI BULANAN
                </h3>
                {evaluasiList.length === 0 ? (
                  <div className="rounded-2xl bg-white p-6 text-center text-xs text-slate-500 shadow-sm ring-1 ring-slate-100">
                    Belum ada evaluasi bulanan.
                  </div>
                ) : (
                  evaluasiList.map((ev) => (
                    <div
                      key={ev.id}
                      className="space-y-1.5 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100"
                    >
                      <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                        {ev.bulan}
                      </span>
                      {ev.kendala && (
                        <p className="text-xs text-slate-700">
                          <strong>Kendala:</strong> {ev.kendala}
                        </p>
                      )}
                      {ev.alasan_tidak_capai && (
                        <p className="text-xs text-slate-700">
                          <strong>Alasan belum capai target:</strong>{" "}
                          {ev.alasan_tidak_capai}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </section>
            )}

            {/* TAB 3: CATATAN PELANGGARAN PRIVAT */}
            {tab === "privat" && (
              <section className="space-y-2.5">
                <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <p>
                    Halaman ini bersifat <strong>privat</strong>. Hanya akun
                    orang tua dari {santri.nama_lengkap} yang dapat membacanya.
                  </p>
                </div>
                {pelanggaranList.length === 0 ? (
                  <div className="rounded-2xl bg-white p-6 text-center text-xs text-slate-500 shadow-sm ring-1 ring-slate-100">
                    Alhamdulillah, belum ada catatan kedisiplinan / pelanggaran.
                  </div>
                ) : (
                  pelanggaranList.map((item) => (
                    <div
                      key={item.id}
                      className="space-y-1 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-800">
                          {item.jenis_pelanggaran}
                        </span>
                        <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-700">
                          {item.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {formatTanggal(item.tanggal)}
                      </p>
                      {item.kronologi && (
                        <p className="text-xs text-slate-600">
                          {item.kronologi}
                        </p>
                      )}
                      {item.tindak_lanjut && (
                        <p className="text-xs text-emerald-700">
                          <strong>Tindak lanjut:</strong> {item.tindak_lanjut}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </section>
            )}

            {/* TAB 4: INFORMASI PONDOK & CATATAN PARENTING */}
            {tab === "info" && (
              <div className="space-y-4">
                <section className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <Megaphone className="h-4 w-4 text-sky-600" />
                    <h3 className="text-xs font-bold tracking-wider text-slate-600">
                      INFORMASI PONDOK
                    </h3>
                  </div>
                  {infoList.length === 0 ? (
                    <div className="rounded-2xl bg-white p-5 text-center text-xs text-slate-500 shadow-sm ring-1 ring-slate-100">
                      Belum ada pengumuman terbaru.
                    </div>
                  ) : (
                    infoList.map((info) => (
                      <div
                        key={info.id}
                        className="space-y-1 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100"
                      >
                        <span className="inline-block rounded-full bg-sky-50 px-2.5 py-0.5 text-[10px] font-bold text-sky-700">
                          {info.kategori}
                          {info.tanggal_kegiatan
                            ? ` • ${formatTanggal(info.tanggal_kegiatan)}`
                            : ""}
                        </span>
                        <h4 className="text-sm font-bold text-slate-800">
                          {info.judul}
                        </h4>
                        <p className="text-xs text-slate-600">{info.isi}</p>
                      </div>
                    ))
                  )}
                </section>

                <section className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <HeartHandshake className="h-4 w-4 text-emerald-600" />
                    <h3 className="text-xs font-bold tracking-wider text-slate-600">
                      CATATAN PARENTING
                    </h3>
                  </div>
                  {parentingList.length === 0 ? (
                    <div className="rounded-2xl bg-white p-5 text-center text-xs text-slate-500 shadow-sm ring-1 ring-slate-100">
                      Belum ada materi parenting.
                    </div>
                  ) : (
                    parentingList.map((pr) => (
                      <div
                        key={pr.id}
                        className="space-y-1 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100"
                      >
                        {pr.edisi && (
                          <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                            {pr.edisi}
                          </span>
                        )}
                        <h4 className="text-sm font-bold text-slate-800">
                          {pr.judul}
                        </h4>
                        <p className="whitespace-pre-line text-xs text-slate-600">
                          {pr.isi}
                        </p>
                      </div>
                    ))
                  )}
                </section>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}