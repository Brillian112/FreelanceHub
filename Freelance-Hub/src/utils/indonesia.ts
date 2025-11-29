/**
 * Terjemahan Bahasa Indonesia untuk platform FreelanceHub
 */

export const ID_TRANSLATIONS = {
  // Common
  save: 'Simpan',
  cancel: 'Batal',
  delete: 'Hapus',
  edit: 'Edit',
  close: 'Tutup',
  confirm: 'Konfirmasi',
  back: 'Kembali',
  next: 'Selanjutnya',
  submit: 'Kirim',
  search: 'Cari',
  filter: 'Filter',
  loading: 'Memuat...',
  error: 'Terjadi kesalahan',
  success: 'Berhasil',
  
  // Auth
  login: 'Masuk',
  signup: 'Daftar',
  logout: 'Keluar',
  email: 'Email',
  password: 'Password',
  fullName: 'Nama Lengkap',
  phone: 'Telepon',
  location: 'Lokasi',
  
  // User roles
  client: 'Klien',
  freelancer: 'Freelancer',
  admin: 'Admin',
  
  // Navigation
  dashboard: 'Dashboard',
  profile: 'Profil',
  orders: 'Pesanan',
  myOrders: 'Pesanan Saya',
  transactions: 'Transaksi',
  analytics: 'Analitik',
  settings: 'Pengaturan',
  
  // Freelancer
  browseFreelancers: 'Cari Freelancer',
  skills: 'Keahlian',
  experience: 'Pengalaman',
  hourlyRate: 'Tarif Per Jam',
  portfolio: 'Portfolio',
  reviews: 'Ulasan',
  
  // Orders & Payments
  orderService: 'Pesan Service',
  paymentMethod: 'Metode Pembayaran',
  creditCard: 'Kartu Kredit/Debit',
  bankTransfer: 'Transfer Bank',
  eWallet: 'E-Wallet',
  totalAmount: 'Total Pembayaran',
  platformFee: 'Biaya Platform',
  servicePrice: 'Harga Service',
  
  // Status
  pending: 'Menunggu',
  inProgress: 'Dalam Proses',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
  
  // Time
  days: 'hari',
  hours: 'jam',
  minutes: 'menit',
  seconds: 'detik',
  
  // Marketplace
  marketplace: 'Marketplace',
  assets: 'Asset',
  download: 'Download',
  purchase: 'Beli',
  free: 'Gratis',
  premium: 'Premium',
  
  // Social
  socialFeed: 'Feed Sosial',
  post: 'Postingan',
  comment: 'Komentar',
  like: 'Suka',
  share: 'Bagikan',
  follow: 'Ikuti',
  following: 'Mengikuti',
  followers: 'Pengikut',
  
  // Messages
  messages: {
    loginSuccess: 'Login berhasil!',
    signupSuccess: 'Akun berhasil dibuat!',
    orderSuccess: 'Pesanan berhasil dibuat!',
    paymentSuccess: 'Pembayaran berhasil!',
    error: 'Terjadi kesalahan. Silakan coba lagi.',
    fillRequired: 'Mohon lengkapi field yang wajib diisi',
  },
  
  // Placeholders
  placeholders: {
    email: 'email@anda.com',
    password: '••••••••',
    fullName: 'Nama Lengkap Anda',
    phone: '+62 812 3456 7890',
    location: 'Jakarta, Indonesia',
    searchFreelancer: 'Cari freelancer berdasarkan skill, nama, atau lokasi...',
    projectDescription: 'Jelaskan detail proyek Anda, requirement, dan ekspektasi...',
  },
  
  // Bank names (Indonesia)
  banks: {
    bca: 'BCA',
    mandiri: 'Mandiri',
    bni: 'BNI',
    bri: 'BRI',
    cimb: 'CIMB Niaga',
    permata: 'Permata',
  },
  
  // E-Wallet (Indonesia)
  eWallets: {
    gopay: 'GoPay',
    ovo: 'OVO',
    dana: 'Dana',
    shopeepay: 'ShopeePay',
    linkaja: 'LinkAja',
  },
};

// Helper function to get translation
export function t(key: string): string {
  const keys = key.split('.');
  let value: any = ID_TRANSLATIONS;
  
  for (const k of keys) {
    value = value?.[k];
    if (!value) return key;
  }
  
  return typeof value === 'string' ? value : key;
}

// Format time in Indonesian
export function formatTimeID(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) return `${days} hari yang lalu`;
  if (hours > 0) return `${hours} jam yang lalu`;
  if (minutes > 0) return `${minutes} menit yang lalu`;
  return 'Baru saja';
}
