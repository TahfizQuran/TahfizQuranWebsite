'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function DaftarSantriPage() {
  const [namaLengkap, setNamaLengkap] = useState('');
  const [namaOrangTua, setNamaOrangTua] = useState('');
  const [noWaOrtu, setNoWaOrtu] = useState('');
  const [nis, setNis] = useState('');
  const [halaqah, setHalaqah] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setIsError(false);

    const { error } = await supabase.from('santri').insert([
      {
        nama_lengkap: namaLengkap,
        nama_orang_tua: namaOrangTua,
        no_wa_ortu: noWaOrtu,
        nis: nis || null,
        halaqah: halaqah || null,
      },
    ]);

    if (error) {
      setIsError(true);
      setMessage(`Gagal mendaftar: ${error.message}`);
    } else {
      setMessage('Pendaftaran santri berhasil dikirim! Silakan tunggu konfirmasi dari Admin.');
      setNamaLengkap('');
      setNamaOrangTua('');
      setNoWaOrtu('');
      setNis('');
      setHalaqah('');
    }
    setSaving(false);
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-emerald-50 p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-sm border border-emerald-100">
        <h1 className="text-2xl font-bold text-emerald-800 mb-2 text-center">
          Pendaftaran Santri Baru
        </h1>
        <p className="text-sm text-slate-500 mb-6 text-center">
          Isi formulir di bawah ini untuk mendaftarkan santri tahfidz.
        </p>

        {message && (
          <div
            className={`mb-4 p-3 rounded-xl text-sm border ${
              isError
                ? 'bg-red-50 text-red-700 border-red-200'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
            }`}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nama Lengkap Santri *
            </label>
            <input
              type="text"
              required
              value={namaLengkap}
              onChange={(e) => setNamaLengkap(e.target.value)}
              placeholder="Contoh: Ahmad Fauzan"
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nama Orang Tua / Wali *
            </label>
            <input
              type="text"
              required
              value={namaOrangTua}
              onChange={(e) => setNamaOrangTua(e.target.value)}
              placeholder="Contoh: Budi Santoso"
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              No. WhatsApp Orang Tua / Wali *
            </label>
            <input
              type="text"
              required
              value={noWaOrtu}
              onChange={(e) => setNoWaOrtu(e.target.value)}
              placeholder="Contoh: 081234567890"
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              NIS (Jika ada)
            </label>
            <input
              type="text"
              value={nis}
              onChange={(e) => setNis(e.target.value)}
              placeholder="Opsional"
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Pilihan Halaqah / Kelas
            </label>
            <input
              type="text"
              value={halaqah}
              onChange={(e) => setHalaqah(e.target.value)}
              placeholder="Contoh: Halaqah A"
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 bg-emerald-700 text-white font-semibold rounded-xl hover:bg-emerald-800 transition disabled:opacity-50"
          >
            {saving ? 'Mengirim...' : 'Kirim Pendaftaran'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/" className="text-sm text-emerald-700 hover:underline">
            &larr; Kembali ke Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}