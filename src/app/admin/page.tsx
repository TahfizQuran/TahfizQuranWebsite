'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

interface Santri {
  id: string;
  nama_lengkap: string;
}

interface Setoran {
  id: string;
  tanggal: string;
  jenis: string;
  juz: number | null;
  surah: string;
  ayat: string;
  predikat: string;
  catatan?: string;
  santri?: { nama_lengkap: string };
}

export default function AdminSetoranPage() {
  const [santriList, setSantriList] = useState<Santri[]>([]);
  const [setoranList, setSetoranList] = useState<Setoran[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [santriId, setSantriId] = useState('');
  const [tanggal, setTanggal] = useState('');
  useEffect(() => {setTanggal(new Date().toISOString().split('T')[0]);}, []);
  const [jenis, setJenis] = useState('Ziyadah');
  const [juz, setJuz] = useState('30');
  const [surah, setSurah] = useState('');
  const [ayat, setAyat] = useState('');
  const [predikat, setPredikat] = useState('Mumtaz');
  const [catatan, setCatatan] = useState('');
  const [message, setMessage] = useState('');

  const loadData = async () => {
    setLoading(true);
    const [santriRes, setoranRes] = await Promise.all([
      supabase.from('santri').select('id, nama_lengkap').order('nama_lengkap'),
      supabase
        .from('setoran')
        .select('*, santri(nama_lengkap)')
        .order('tanggal', { ascending: false })
        .limit(50),
    ]);

    if (santriRes.data) setSantriList(santriRes.data);
    if (setoranRes.data) setSetoranList(setoranRes.data as Setoran[]);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    const { error } = await supabase.from('setoran').insert([
      {
        santri_id: santriId,
        tanggal,
        jenis,
        juz: juz ? Number(juz) : null,
        surah,
        ayat,
        predikat,
        catatan: catatan || null,
      },
    ]);

    if (error) {
      setMessage(`Gagal menyimpan setoran: ${error.message}`);
    } else {
      setMessage('Setoran berhasil disimpan.');
      setSurah('');
      setAyat('');
      setCatatan('');
      loadData();
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus riwayat setoran ini?')) return;
    const { error } = await supabase.from('setoran').delete().eq('id', id);
    if (!error) loadData();
  };

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-emerald-800">Input Setoran Harian</h1>
            <p className="text-sm text-slate-500">Catat hafalan Ziyadah dan Muraja&apos;ah santri.</p>
          </div>
          <Link
            href="/admin"
            className="px-4 py-2 text-sm bg-white border border-slate-200 rounded-xl hover:bg-slate-100"
          >
            &larr; Kembali
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
          <h2 className="font-bold text-slate-800">Form Setoran Baru</h2>
          {message && (
            <div className="p-3 rounded-xl text-sm bg-emerald-50 text-emerald-800 border border-emerald-200">
              {message}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Santri *</label>
              <select
                required
                value={santriId}
                onChange={(e) => setSantriId(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl bg-white"
              >
                <option value="">-- Pilih Santri --</option>
                {santriList.map((s) => (
                  <option key={s.id} value={s.id}>{s.nama_lengkap}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tanggal *</label>
              <input
                type="date"
                required
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Jenis Setoran</label>
              <select
                value={jenis}
                onChange={(e) => setJenis(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl bg-white"
              >
                <option value="Ziyadah">Ziyadah (Hafalan Baru)</option>
                <option value="Muraja'ah">Muraja&apos;ah (Mengulang)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Juz</label>
              <input
                type="number"
                min={1}
                max={30}
                value={juz}
                onChange={(e) => setJuz(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nama Surah *</label>
              <input
                type="text"
                required
                value={surah}
                onChange={(e) => setSurah(e.target.value)}
                placeholder="Contoh: An-Naba'"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Ayat *</label>
              <input
                type="text"
                required
                value={ayat}
                onChange={(e) => setAyat(e.target.value)}
                placeholder="Contoh: 1-20"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Predikat / Nilai</label>
              <select
                value={predikat}
                onChange={(e) => setPredikat(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl bg-white"
              >
                <option value="Mumtaz">Mumtaz (Sangat Lancar)</option>
                <option value="Jayyid Jiddan">Jayyid Jiddan (Lancar)</option>
                <option value="Jayyid">Jayyid (Cukup)</option>
                <option value="Maqbul">Maqbul (Perlu Mengulang)</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Catatan Ustadz (Opsional)</label>
              <input
                type="text"
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Contoh: Tajwid sudah baik, perhatikan mad"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-emerald-700 text-white font-semibold rounded-xl hover:bg-emerald-800 disabled:opacity-50"
          >
            {saving ? 'Menyimpan...' : 'Simpan Setoran'}
          </button>
        </form>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-4">Tanggal</th>
                <th className="p-4">Santri</th>
                <th className="p-4">Jenis</th>
                <th className="p-4">Hafalan</th>
                <th className="p-4">Predikat</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-4 text-center text-slate-500">Memuat riwayat...</td>
                </tr>
              ) : setoranList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-4 text-center text-slate-500">Belum ada setoran tercatat.</td>
                </tr>
              ) : (
                setoranList.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="p-4 text-slate-600">{item.tanggal}</td>
                    <td className="p-4 font-medium text-slate-800">{item.santri?.nama_lengkap || '-'}</td>
                    <td className="p-4">{item.jenis}</td>
                    <td className="p-4">
                      Juz {item.juz || '-'} — {item.surah} ({item.ayat})
                    </td>
                    <td className="p-4 font-medium text-emerald-700">{item.predikat}</td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="text-red-600 hover:underline font-medium"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}