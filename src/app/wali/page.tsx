'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

interface Santri {
  id: string;
  nama_lengkap: string;
  nis?: string;
  halaqah?: string;
}

interface Setoran {
  id: string;
  santri_id: string;
  tanggal: string;
  jenis: string;
  juz: number | null;
  surah: string;
  ayat: string;
  predikat: string;
  catatan?: string;
}

interface Lembaga {
  nama_lembaga?: string;
  logo_url?: string;
}

export default function WaliPortalPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [waliName, setWaliName] = useState('Wali Santri');
  const [lembaga, setLembaga] = useState<Lembaga | null>(null);
  const [santriList, setSantriList] = useState<Santri[]>([]);
  const [selectedSantriId, setSelectedSantriId] = useState<string>('');
  const [setoranList, setSetoranList] = useState<Setoran[]>([]);

  useEffect(() => {
    const loadPortal = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const [profileRes, lembagaRes, santriRes] = await Promise.all([
        supabase.from('profiles').select('nama_lengkap').eq('id', user.id).single(),
        supabase.from('lembaga').select('nama_lembaga, logo_url').limit(1).single(),
        supabase.from('santri').select('id, nama_lengkap, nis, halaqah').eq('wali_id', user.id).order('nama_lengkap'),
      ]);

      if (profileRes.data?.nama_lengkap) setWaliName(profileRes.data.nama_lengkap);
      if (lembagaRes.data) setLembaga(lembagaRes.data);

      const list = santriRes.data || [];
      setSantriList(list);

      if (list.length > 0) {
        setSelectedSantriId(list[0].id);
      }
      setLoading(false);
    };

    loadPortal();
  }, [router]);

  useEffect(() => {
    const loadSetoran = async () => {
      if (!selectedSantriId) {
        setSetoranList([]);
        return;
      }

      const { data } = await supabase
        .from('setoran')
        .select('*')
        .eq('santri_id', selectedSantriId)
        .order('tanggal', { ascending: false });

      setSetoranList((data as Setoran[]) || []);
    };

    loadSetoran();
  }, [selectedSantriId]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  const totalZiyadah = setoranList.filter((s) => s.jenis === 'Ziyadah').length;
  const totalMurajaah = setoranList.filter((s) => s.jenis !== 'Ziyadah').length;
  const totalMumtaz = setoranList.filter((s) => s.predikat === 'Mumtaz').length;

  const activeSantri = santriList.find((s) => s.id === selectedSantriId);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-emerald-50 text-emerald-800">
        Memuat portal wali santri...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-emerald-50 p-4 sm:p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <header className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-emerald-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {lembaga?.logo_url ? (
              <img
                src={lembaga.logo_url}
                alt="Logo"
                className="w-12 h-12 rounded-xl object-contain border border-slate-200 p-1"
              />
            ) : null}
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-emerald-800">
                {lembaga?.nama_lembaga || 'Portal Wali Santri'}
              </h1>
              <p className="text-sm text-slate-500">Assalamu&apos;alaikum, {waliName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={() => window.print()}
              className="px-4 py-2 text-sm font-medium text-emerald-700 bg-emerald-50 rounded-xl hover:bg-emerald-100 transition print:hidden"
            >
              Cetak Laporan
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-xl hover:bg-red-100 transition print:hidden"
            >
              Keluar
            </button>
          </div>
        </header>

        {santriList.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 text-center">
            <h2 className="text-lg font-bold text-slate-800 mb-2">Belum Ada Data Santri Tertaut</h2>
            <p className="text-sm text-slate-500">
              Akun wali Anda belum dihubungkan ke data santri. Silakan hubungi Admin/Ustadz untuk menautkan akun Anda.
            </p>
          </div>
        ) : (
          <>
            {/* Pilih Santri jika lebih dari 1 */}
            {santriList.length > 1 && (
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-wrap items-center gap-3 print:hidden">
                <span className="text-sm font-medium text-slate-600">Pilih Santri:</span>
                {santriList.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSelectedSantriId(s.id)}
                    className={`px-4 py-2 text-sm rounded-xl font-medium transition ${
                      selectedSantriId === s.id
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {s.nama_lengkap}
                  </button>
                ))}
              </div>
            )}

            {/* Info Santri & Ringkasan Statistik */}
            <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <div className="mb-4 pb-4 border-b border-slate-100">
                <h2 className="text-lg font-bold text-slate-800">{activeSantri?.nama_lengkap}</h2>
                <p className="text-sm text-slate-500">
                  NIS: {activeSantri?.nis || '-'} &bull; Halaqah: {activeSantri?.halaqah || '-'}
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-xs text-slate-500">Total Setoran</p>
                  <p className="text-2xl font-bold text-slate-800">{setoranList.length}</p>
                </div>
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
                  <p className="text-xs text-emerald-700">Ziyadah</p>
                  <p className="text-2xl font-bold text-emerald-800">{totalZiyadah}</p>
                </div>
                <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
                  <p className="text-xs text-blue-700">Muraja&apos;ah</p>
                  <p className="text-2xl font-bold text-blue-800">{totalMurajaah}</p>
                </div>
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
                  <p className="text-xs text-amber-700">Predikat Mumtaz</p>
                  <p className="text-2xl font-bold text-amber-800">{totalMumtaz}</p>
                </div>
              </div>
            </section>

            {/* Tabel Riwayat Setoran */}
            <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
              <div className="p-5 border-b border-slate-100">
                <h3 className="font-bold text-slate-800">Riwayat Setoran Hafalan</h3>
              </div>
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="p-4">Tanggal</th>
                    <th className="p-4">Jenis</th>
                    <th className="p-4">Hafalan</th>
                    <th className="p-4">Predikat</th>
                    <th className="p-4">Catatan Ustadz</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {setoranList.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-slate-500">
                        Belum ada riwayat setoran untuk santri ini.
                      </td>
                    </tr>
                  ) : (
                    setoranList.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="p-4 text-slate-600 whitespace-nowrap">{item.tanggal}</td>
                        <td className="p-4">{item.jenis}</td>
                        <td className="p-4 font-medium text-slate-800">
                          Juz {item.juz || '-'} — {item.surah} ({item.ayat})
                        </td>
                        <td className="p-4 font-medium text-emerald-700">{item.predikat}</td>
                        <td className="p-4 text-slate-500">{item.catatan || '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </section>
          </>
        )}
      </div>
    </main>
  );
}