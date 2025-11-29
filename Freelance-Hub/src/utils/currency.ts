/**
 * Format angka menjadi format Rupiah Indonesia
 * @param amount - Jumlah dalam angka
 * @returns String format Rupiah (contoh: "Rp 1.500.000")
 */
export function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

/**
 * Format angka singkat untuk Rupiah (K, Jt, M)
 * @param amount - Jumlah dalam angka
 * @returns String format Rupiah singkat (contoh: "Rp 1,5 Jt")
 */
export function formatRupiahShort(amount: number): string {
  if (amount >= 1000000000) {
    return `Rp ${(amount / 1000000000).toFixed(1)} M`;
  }
  if (amount >= 1000000) {
    return `Rp ${(amount / 1000000).toFixed(1)} Jt`;
  }
  if (amount >= 1000) {
    return `Rp ${(amount / 1000).toFixed(0)} K`;
  }
  return `Rp ${amount.toLocaleString('id-ID')}`;
}
