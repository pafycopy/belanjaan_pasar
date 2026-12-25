export type ItemKeranjang = {
  uid: string;
  produkId: string;
  jumlah: number;
  hargaSatuan: number;   // harga saat ditambahkan
  catatan?: string;      // catatan khusus pelanggan untuk produk

    // Data dari server, dipakai kalau produknya tidak ada di katalog HP
  server?: {
    nama: string;
    satuan?: string;
    beratGram: number;
    stok: number; // 0 = habis atau nonaktif
  };
};

// Data yang dikirim dari layar produk. uid dibuat oleh repository (nanti: oleh server).
export type ItemKeranjangInput = Omit<ItemKeranjang, "uid">;
