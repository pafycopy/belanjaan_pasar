// Teks fitur Ngebelanjain (titip belanja pasar). Boleh digabung ke TEKS di teks.ts bila mau.
export const TEKS_NGEBELANJAIN = {
  judul: "Buat Permintaan Ngebelanjain",
  pesananSaya: "Pesanan Saya",
  kosongJudul: "Belum ada pesanan Ngebelanjain.",
  kosongPesan: "Yuk, titip kebutuhan belanja pasar dan biar kami yang belanjain!",
  mulai: "Mulai Ngebelanjain",
  terkunci: {
    judul: "Selesaikan pembayaran sebelumnya",
    pesan: "Kamu masih memiliki pesanan Ngebelanjain yang belum dibayar. Selesaikan pembayaran pesanan tersebut terlebih dahulu sebelum membuat pesanan baru.",
    kembali: "Kembali ke Pesanan",
  },

  noPesanan: (no: string) => `No. Pesanan: #${no}`,
  pesananAnda: "Pesanan Anda",
  badge: {
    diproses: "Pesanan Diterima",
    dibelanjain: "Sedang Dibelanjain",
    pembayaran: "Pembayaran Tersedia",
    dibayar: "Sudah Dibayar",
    selesai: "Selesai",
  },
  dipesanPukul: "Dipesan pukul",
  estimasiSelesai: "Estimasi Selesai",
  chatWa: "Hubungi Admin",
  detail: "Detail",
  bacaSelengkapnya: "Baca selengkapnya",
  lebihSedikit: "Tampilkan lebih sedikit",
  chatWaPesan: (no: string) => `Halo, saya ingin menanyakan pesanan Ngebelanjain #${no}.`,
  waBelumDiatur: {
    judul: "WhatsApp belum diatur",
    pesan: "Nomor WhatsApp admin belum diisi (NOMOR_WA_NGEBELANJAIN di data/ngebelanjain.ts).",
  },
  waGagal: { judul: "Tidak bisa membuka WhatsApp", pesan: "Pastikan WhatsApp terpasang di HP Anda." },
  gagal: { judul: "Terjadi kesalahan", pesan: "Perubahan belum tersimpan. Coba lagi." },

  halamanDetail: {
    judul: "Detail Pesanan",
    daftarBelanja: "Daftar Belanja",
    jumlahBarang: (n: number) => `${n} barang`,
    pengiriman: "Pengiriman",
    alamat: "Alamat Pengantaran",
    waktuPesan: "Waktu Pemesanan",
    tidakDitemukan: "Pesanan tidak ditemukan.",
  },

  metode: {
    judul: "Metode Pembayaran",
    bayar: "Bayar Sekarang",
    konfirmasi: {
      qris: "Konfirmasi Pembayaran QRIS",
      transfer: "Konfirmasi BCA Virtual Account",
      cod: "Konfirmasi Pesanan COD",
    },
  },

  menunggu: {
    judul: "Menunggu Pembayaran",
    kembali: "Kembali pilih metode pembayaran",
    batas: "Batas waktu pembayaran",
    menit: (waktu: string) => `${waktu} MENIT`,
    cod: "Bayar di Tempat (COD)",
    va: {
      label: "Nomor Virtual Account BCA",
      salin: "Salin",
      tersalin: "Tersalin",
      ket: (total: string) =>
        `Bayar tepat ${total} ke nomor Virtual Account di atas lewat ATM, m-banking, atau internet banking BCA.`,
      simulasi: "Nomor VA simulasi untuk pengembangan",
    },
    sesuaiTagihan: "sesuai tagihan",
    poweredBy: "Powered by QRIS",
    nmid: (id: string) => `NMID: ${id}`,
    tidakDitemukan: "Tagihan pembayaran tidak ditemukan.",
    gagalPerbarui: { judul: "Gagal memperbarui pesanan", pesan: "Silakan kembali ke Pembayaran Tersedia." },
    gagalLunas: { judul: "Pembayaran belum dapat diperbarui", pesan: "Coba lagi." },
    simulasiLunas: "DEV: Simulasikan Pembayaran Berhasil",
    rincian: "Rincian",
    nominal: "Nominal",
    totalProduk: "Total Produk",
    jasaHelper: "Jasa Helper",
    ongkir: "Ongkir",
    totalBayar: "Total Pembayaran:",
    qrisKosong: "QRIS DEMO",
    codKet: (total: string) => `Bayar tunai ke kurir saat pesanan sampai. Siapkan uang sebesar ${total}.`,
    habis: "Waktu pembayaran habis. Kembali untuk memilih metode pembayaran lagi.",
  },

  kedaluwarsa: { judul: "Pembayaran Kedaluwarsa", baru: "Pembayaran Baru", tutup: "Tutup" },

  dibayar: {
    chip: "Pembayaran Berhasil!",
    nomor: "Nomor Pesanan",
    ringkasan: "Ringkasan Pesanan",
    produk: (n: number) => `${n} produk`,
    metode: "Metode Pembayaran",
    waktu: "Waktu Pembayaran",
    totalDibayar: "Total Dibayar",
    lunas: "LUNAS",
    catatan: "Pembayaran sudah diterima. Pesanan akan segera disiapkan untuk proses pengantaran.",
    detailPembayaran: "Detail Pembayaran",
    bacaSelengkapnya: "Baca selengkapnya…",
    detail: "Lihat Detail Pengantaran",
    segera: { judul: "Segera hadir", pesan: "Detail pengantaran Ngebelanjain belum tersedia." },
  },

  daftar: {
    judul: "Daftar Ngebelanjain",
    hapus: "Hapus Daftar",
    label: "Mau dibelanjain apa dari pasar?",
    placeholder: "Masukkan nama produk, jumlah, dan satuan.\nContoh: \n - Cabai rawit merah - 500 gram, \n - Bawang Putih - 5 ribu, \n - Kunyit - 2 ribu,\n - Daun Jeruk - 3 ribu",
    catatan: "Total tagihan final akan tersedia setelah barang selesai dibelanjakan dan ditimbang.",
    kirim: "Kirim Permintaan Belanja",
    kosong: { judul: "Daftar belanja masih kosong", pesan: "Tulis barang yang mau dibelanjain, satu barang per baris." },
  },

  // Hanya mode pengembangan: simulasi tugas admin memindahkan pesanan ke tahap berikutnya
  dev: (no: string) => `DEV: majukan status #${no} (tugas admin)`,
} as const;
