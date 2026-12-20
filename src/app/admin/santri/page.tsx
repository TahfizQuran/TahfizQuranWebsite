'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

interface Santri {
  id: string;
  nama_lengkap: string;
  nis?: string;
  halaqah?: string;
  no_wa_ortu?: string | null;
}

export default function AdminSantriPage() {
  const [santriList, setSantriList] = useState<Santri[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [namaLengkap, setNamaLengkap] = useState('');
  const [nis, setNis] = useState('');
  const [halaqah, setHalaqah] = useState('');
  const [noWaOrtu, setNoWaOrtu] = useState('');
  const [message, setMessage] = useState('');

  const fetchSantri = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('santri')
      .select('*')
      .order('nama_lengkap', { ascending: true });

    if (!error && data) setSantriList(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchSantri();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    const payload: Record<string, string | null> = {
      nama_lengkap: namaLengkap,
      nis: nis || null,
      halaqah: halaqah || null,
      no_wa_ortu: noWaOrtu.trim() || null,
    };

    const { error } = await supabase.from('santri').insert([payload]);

    if (error) {
      setMessage(`Gagal menambah santri: ${error.message}`);
    } else {
      setMessage('Data santri berhasil ditambahkan.');
      setNamaLengkap('');
      setNis('');
      setHalaqah('');
      setNoWaOrtu('');
      fetchSantri();
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus data santri ini?')) return;
    const { error } = await supabase.from('santri').delete().eq('id', id);
    if (!error) fetchSantri();
  };

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-emerald-800">Data Santri &amp; Wali</h1>
            <p className="text-sm text-slate-500">Kelola daftar santri tahfidz dan kontak WhatsApp orang tua.</p>
          </div>
          <Link
            href="/admin"
            className="px-4 py-2 text-sm bg-white border border-slate-200 rounded-xl hover:bg-slate-100"
          >
            &larr; Kembali
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
          <h2 className="font-bold text-slate-800">Tambah Santri Baru</h2>
          {message && (
            <div className="p-3 rounded-xl text-sm bg-emerald-50 text-emerald-800 border border-emerald-200">
              {message}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nama Lengkap *</label>
              <input
                type="text"
                required
                value={namaLengkap}
                onChange={(e) => setNamaLengkap(e.target.value)}
                placeholder="Contoh: Ahmad Fauzan"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">NIS (Opsional)</label>
              <input
                type="text"
                value={nis}
                onChange={(e) => setNis(e.target.value)}
                placeholder="Contoh: 2026001"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Halaqah / Kelas</label>
              <input
                type="text"
                value={halaqah}
                onChange={(e) => setHalaqah(e.target.value)}
                placeholder="Contoh: Halaqah A"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">No. WhatsApp Orang Tua (Opsional)</label>
              <input
                type="text"
                value={noWaOrtu}
                onChange={(e) => setNoWaOrtu(e.target.value)}
                placeholder="Contoh: 0812xxxxxxxx"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-emerald-700 text-white font-semibold rounded-xl hover:bg-emerald-800 disabled:opacity-50"
          >
            {saving ? 'Menyimpan...' : 'Simpan Santri'}
          </button>
        </form>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-4">Nama Lengkap</th>
                <th className="p-4">NIS</th>
                <th className="p-4">Halaqah</th>
                <th className="p-4">No. WA Ortu</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-slate-500">Memuat data...</td>
                </tr>
              ) : santriList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-slate-500">Belum ada data santri.</td>
                </tr>
              ) : (
                santriList.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="p-4 font-medium text-slate-800">{item.nama_lengkap}</td>
                    <td className="p-4 text-slate-600">{item.nis || '-'}</td>
                    <td className="p-4 text-slate-600">{item.halaqah || '-'}</td>
                    <td className="p-4 text-slate-600">{item.no_wa_ortu || '-'}</td>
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