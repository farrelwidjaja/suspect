const JALUR: Record<string, string> = {
  klik: 'M10 14a4 4 0 0 0 5.7 0l3.5-3.5a4 4 0 0 0-5.7-5.7l-1.2 1.2M14 10a4 4 0 0 0-5.7 0l-3.5 3.5a4 4 0 0 0 5.7 5.7l1.2-1.2',
  balas: 'M9 7 4 12l5 5M4 12h10a6 6 0 0 1 6 6v1',
  abaikan: 'M5 5l14 14M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  verifikasi: 'M12 3l7 3v5c0 5-3 8.5-7 10-4-1.500-7-5-7-10V6zM8.800 12l2.200 2.200 4.200-4.400',
  lapor: 'M6 21V4M6 5h11l-2.500 4L17 13H6',
  berkas: 'M7 3h7l5 5v13H7zM14 3v5h5M12 12v5M9.500 15l2.500 2.500 2.500-2.500',
  foto: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.500 9h.01',
  kembali: 'M15 5l-7 7 7 7',
  lanjut: 'M9 5l7 7-7 7',
  ulang: 'M4 12a8 8 0 1 1 2.500 5.800M4 19v-5h5',
  main: 'M4 6h16v10H11l-4 4v-4H4z',
  periksa: 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500 21 21',
  suara: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11',
  senyap: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5',
  telepon: 'M6 3h3l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z',
}
export function Ikon({ nama, besar = 24 }: { nama: string; besar?: number }) {
  return (
    <svg width={besar} height={besar} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={JALUR[nama]} />
    </svg>
  )
}
