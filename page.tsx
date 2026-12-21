'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import TabelLaporan, { Transaksi } from '../components/TabelLaporan';

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [transaksiList, setTransaksiList] = useState<Transaksi[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const [tanggal, setTanggal] = useState('');
  const [sumberDana, setSumberDana] = useState('');
  const [kategori, setKategori] = useState('Gaji Bulanan');
  const [nominal, setNominal] = useState('');
  const [keterangan, setKeterangan] = useState('');
  const [simpanLoading, setSimpanLoading] = useState(false);
  const [filterBulan, setFilterBulan] = useState('');
  const [tanggalCetak, setTanggalCetak] = useState('');

  useEffect(() => {
    const hariIni = new Date().toISOString().split('T')[0];
    setTanggal(hariIni);
    setTanggalCetak(new Date().toLocaleDateString('id-ID'));
    cekUser();
  }, []);

  const cekUser = async () => {
    const { data } = await supabase.auth.getSession();
    setUser(data.session?.user ?? null);
    setLoadingAuth(false);
    if (data.session?.user) ambilData();
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setLoginError('Email atau password salah!');
    else {
      setUser(data.user);
      ambilData();
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setTransaksiList([]);
  };

  const ambilData = async () => {
    setLoadingData(true);
    const { data } = await supabase
      .from('transaksi_masuk')
      .select('*')
      .order('tanggal', { ascending: false });
    if (data) setTransaksiList(data);
    setLoadingData(false);
  };

  const handleTambah = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sumberDana || !nominal) return;
    setSimpanLoading(true);
    const { error } = await supabase.from('transaksi_masuk').insert([
      { tanggal, sumber_dana: sumberDana, kategori, nominal: Number(nominal), keterangan },
    ]);
    if (!error) {
      setSumberDana('');
      setNominal('');
      setKeterangan('');
      ambilData();
    } else alert('Gagal menyimpan: ' + error.message);
    setSimpanLoading(false);
  };

  const handleHapus = async (id: number) => {
    if (!confirm('Hapus catatan pemasukan ini?')) return;
    const { error } = await supabase.from('transaksi_masuk').delete().eq('id', id);
    if (!error) ambilData();
  };

  const formatRupiah = (angka: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);

  const dataTampil = filterBulan
    ? transaksiList.filter((item) => item.tanggal.startsWith(filterBulan))
    : transaksiList;

  const totalPemasukan = dataTampil.reduce((acc, item) => acc + Number(item.nominal), 0);

  if (loadingAuth) return <div className="min-h-screen flex items-center justify-center">Memuat...</div>;

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
          <h1 className="text-2xl font-bold text-center text-slate-800 mb-2">Keuangan Keluarga</h1>
          <p className="text-sm text-center text-slate-500 mb-6">Login Admin Uang Masuk</p>
          {loginError && <div className="bg-red-100 text-red-700 p-3 rounded-lg text-sm mb-4">{loginError}</div>}
          <form onSubmit={handleLogin} className="space-y-4">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Admin" className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-800" />
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-800" />
            <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-lg">Masuk</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-emerald-700 text-white shadow print:hidden">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold">Catatan Uang Masuk Keluarga</h1>
            <p className="text-xs text-emerald-100">{user.email}</p>
          </div>
          <button onClick={handleLogout} className="bg-emerald-800 hover:bg-emerald-900 px-4 py-2 rounded-lg text-sm">Logout</button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-6">
        <div className="hidden print:block text-center border-b-2 border-slate-800 pb-4">
          <h1 className="text-2xl font-bold uppercase">Laporan Uang Masuk Keluarga</h1>
          <p className="text-sm">Periode: {filterBulan || 'Semua Waktu'} | Dicetak: {tanggalCetak}</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <p className="text-sm text-slate-500">Total Uang Masuk {filterBulan ? `(${filterBulan})` : ''}</p>
            <h2 className="text-3xl font-bold text-emerald-600">{formatRupiah(totalPemasukan)}</h2>
          </div>
          <div className="flex flex-wrap gap-2 print:hidden">
            <input type="month" value={filterBulan} onChange={(e) => setFilterBulan(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
            {filterBulan && <button onClick={() => setFilterBulan('')} className="text-xs underline px-2">Reset</button>}
            <button onClick={() => window.print()} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium">Cetak Laporan / PDF</button>
          </div>
        </div>

        <form onSubmit={handleTambah} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4 print:hidden">
          <input type="date" required value={tanggal} onChange={(e) => setTanggal(e.target.value)} className="border border-slate-300 rounded-lg p-2" />
          <input type="text" required value={sumberDana} onChange={(e) => setSumberDana(e.target.value)} placeholder="Sumber Dana / Pemberi" className="border border-slate-300 rounded-lg p-2" />
          <select value={kategori} onChange={(e) => setKategori(e.target.value)} className="border border-slate-300 rounded-lg p-2 bg-white">
            <option value="Gaji Bulanan">Gaji Bulanan</option>
            <option value="Usaha / Sampingan">Usaha / Sampingan</option>
            <option value="Tabungan / Investasi">Tabungan / Investasi</option>
            <option value="Pemberian / Hadiah">Pemberian / Hadiah</option>
            <option value="Lainnya">Lainnya</option>
          </select>
          <input type="number" required min="1" value={nominal} onChange={(e) => setNominal(e.target.value)} placeholder="Nominal (Rp)" className="border border-slate-300 rounded-lg p-2" />
          <input type="text" value={keterangan} onChange={(e) => setKeterangan(e.target.value)} placeholder="Keterangan (Opsional)" className="border border-slate-300 rounded-lg p-2 md:col-span-2" />
          <button type="submit" disabled={simpanLoading} className="md:col-span-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-lg">
            {simpanLoading ? 'Menyimpan...' : '+ Simpan Uang Masuk'}
          </button>
        </form>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 font-semibold">Riwayat Transaksi Uang Masuk</div>
          <TabelLaporan dataTampil={dataTampil} loadingData={loadingData} onHapus={handleHapus} formatRupiah={formatRupiah} />
        </div>
      </main>
    </div>
  );
}
