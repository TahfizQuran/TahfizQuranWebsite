'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function AdminLembagaPage() {
  const [lembagaId, setLembagaId] = useState<string | null>(null);
  const [namaLembaga, setNamaLembaga] = useState('');
  const [alamat, setAlamat] = useState('');
  const [telepon, setTelepon] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadLembaga = async () => {
      const { data } = await supabase.from('lembaga').select('*').limit(1).maybeSingle();
      if (data) {
        setLembagaId(data.id);
        setNamaLembaga(data.nama_lembaga || '');
        setAlamat(data.alamat || '');
        setTelepon(data.telepon || '');
        setLogoUrl(data.logo_url || '');
      }
    };
    loadLembaga();
  }, []);

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setMessage('');
    const fileExt = file.name.split('.').pop();
    const fileName = `logo-${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('lembaga')
      .upload(fileName, file, { upsert: true });

    if (uploadError) {
      setMessage(`Gagal upload logo: ${uploadError.message}`);
    } else {
      const { data } = supabase.storage.from('lembaga').getPublicUrl(fileName);
      setLogoUrl(data.publicUrl);
      setMessage('Logo berhasil diunggah! Jangan lupa klik Simpan Profil.');
    }
    setUploading(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    const payload = {
      nama_lembaga: namaLembaga,
      alamat,
      telepon,
      logo_url: logoUrl,
    };

    const { error } = lembagaId
      ? await supabase.from('lembaga').update(payload).eq('id', lembagaId)
      : await supabase.from('lembaga').insert([payload]);

    if (error) {
      setMessage(`Gagal menyimpan profil: ${error.message}`);
    } else {
      setMessage('Profil lembaga berhasil disimpan.');
    }
    setSaving(false);
  };

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-emerald-800">Profil Lembaga</h1>
            <p className="text-sm text-slate-500">Atur identitas resmi dan logo Rumah Tahfidz.</p>
          </div>
          <Link
            href="/admin"
            className="px-4 py-2 text-sm bg-white border border-slate-200 rounded-xl hover:bg-slate-100"
          >
            &larr; Kembali
          </Link>
        </div>

        <form onSubmit={handleSave} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-5">
          {message && (
            <div className="p-3 rounded-xl text-sm bg-emerald-50 text-emerald-800 border border-emerald-200">
              {message}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-24 h-24 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden">
              {logoUrl ? (
                <img src={logoUrl} alt="Logo Lembaga" className="w-full h-full object-contain" />
              ) : (
                <span className="text-xs text-slate-400 text-center px-2">Belum ada logo</span>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Upload Logo Lembaga</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadLogo}
                disabled={uploading}
                className="text-sm text-slate-600"
              />
              {uploading && <p className="text-xs text-emerald-700 mt-1">Mengunggah...</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nama Lembaga *</label>
            <input
              type="text"
              required
              value={namaLembaga}
              onChange={(e) => setNamaLembaga(e.target.value)}
              placeholder="Contoh: Rumah Tahfidz Al-Qur'an"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Alamat Lengkap</label>
            <textarea
              rows={3}
              value={alamat}
              onChange={(e) => setAlamat(e.target.value)}
              placeholder="Alamat lengkap lembaga..."
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nomor Telepon / WhatsApp</label>
            <input
              type="text"
              value={telepon}
              onChange={(e) => setTelepon(e.target.value)}
              placeholder="Contoh: 0812xxxxxxxx"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-emerald-700 text-white font-semibold rounded-xl hover:bg-emerald-800 disabled:opacity-50"
          >
            {saving ? 'Menyimpan...' : 'Simpan Profil Lembaga'}
          </button>
        </form>
      </div>
    </main>
  );
}