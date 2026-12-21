'use client';

export interface Transaksi {
  id: number;
  tanggal: string;
  sumber_dana: string;
  kategori: string;
  nominal: number;
  keterangan: string;
}

interface Props {
  dataTampil: Transaksi[];
  loadingData: boolean;
  onHapus: (id: number) => void;
  formatRupiah: (angka: number) => string;
}

export default function TabelLaporan({
  dataTampil,
  loadingData,
  onHapus,
  formatRupiah,
}: Props) {
  if (loadingData) {
    return <p className="p-6 text-center text-slate-500">Memuat data...</p>;
  }

  if (dataTampil.length === 0) {
    return <p className="p-6 text-center text-slate-500">Belum ada catatan uang masuk.</p>;
  }

  return (
    <div className="divide-y divide-slate-200">
      {dataTampil.map((item) => (
        <div
          key={item.id}
          className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50"
        >
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                {item.kategori}
              </span>
              <span className="text-xs text-slate-500">{item.tanggal}</span>
            </div>
            <p className="font-semibold text-slate-800 mt-1">{item.sumber_dana}</p>
            {item.keterangan && (
              <p className="text-xs text-slate-500">{item.keterangan}</p>
            )}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-4">
            <span className="font-bold text-emerald-600">
              {formatRupiah(item.nominal)}
            </span>
            <button
              onClick={() => onHapus(item.id)}
              className="text-red-600 hover:text-red-800 text-xs font-medium print:hidden"
            >
              Hapus
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
