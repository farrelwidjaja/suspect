import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { JenisLangkah, Langkah } from '../data/skenario.ts'

export type Simpul = 'ponsel' | 'server' | 'rekening' | 'kontak'
export interface LabelPos { x: number; y: number; tampak: boolean }
export interface Bingkai { simpul: Record<Simpul, LabelPos>; muatan: LabelPos }

export const DURASI_LANGKAH = 4.2

// Senada dengan warna label di gaya.css
const WARNA: Record<JenisLangkah, number> = { data: 0x7cc7f5, uang: 0xff8573, kendali: 0xffcf4a, sebar: 0xffab57, tahan: 0xff6a58, tenang: 0xa6f0cb }
const RUTE: Record<JenisLangkah, [Simpul, Simpul]> = {
  data: ['ponsel', 'server'], uang: ['ponsel', 'rekening'], kendali: ['server', 'ponsel'], sebar: ['ponsel', 'kontak'], tahan: ['server', 'ponsel'], tenang: ['server', 'ponsel'],
}
const TITIK: Record<Simpul, THREE.Vector3> = {
  ponsel: new THREE.Vector3(-3.1, 1.75, 1.2),
  server: new THREE.Vector3(0.1, 2.1, -2.1),
  rekening: new THREE.Vector3(3.2, 1.35, 1.0),
  kontak: new THREE.Vector3(0.1, 0.75, 3.1),
}
const TINGGI_LABEL: Record<Simpul, number> = { ponsel: 1.75, server: 1.65, rekening: 1.15, kontak: 0.75 }
const JUMLAH = 9
/** Warna cakrawala saat senja. Kabut dan langit bertemu di warna yang sama. */
const KABUT = 0xc65a5e
const PERCIK = 46
const PERISAI = 1.75

const halus = (t: number) => t * t * (3 - 2 * t)
const jepit = (t: number) => Math.min(1, Math.max(0, t))

function kanvas(w: number, h: number, gambar: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement('canvas')
  el.width = w; el.height = h
  gambar(el.getContext('2d')!)
  const t = new THREE.CanvasTexture(el)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}
function kotak(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, isi: string) {
  c.fillStyle = isi; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill()
}

/** Perisai energi: tepi bercahaya, pola segi enam halus, terbuka dari bawah ke atas, dan beriak di titik yang dihantam. */
const PERISAI_VERT = /* glsl */ `
varying vec3 vN; varying vec3 vP; varying vec3 vV;
void main() {
  vP = position / ${PERISAI.toFixed(2)};
  vec4 m = modelViewMatrix * vec4(position, 1.0);
  vN = normalize(normalMatrix * normal); vV = normalize(-m.xyz);
  gl_Position = projectionMatrix * m;
}`
const PERISAI_FRAG = /* glsl */ `
uniform float uBuka, uKuat, uHantam, uRiak; uniform vec3 uTitik;
varying vec3 vN; varying vec3 vP; varying vec3 vV;
float segi(vec2 p) {
  vec2 r = vec2(1.0, 1.7320508), h = r * 0.5;
  vec2 a = mod(p, r) - h, b = mod(p - h, r) - h;
  vec2 q = abs(dot(a, a) < dot(b, b) ? a : b);
  return max(q.x, dot(q, normalize(r)));
}
void main() {
  float tinggi = vP.y * 0.5 + 0.5;
  if (tinggi > uBuka * 1.04) discard;
  float hadap = abs(dot(normalize(vN), normalize(vV)));
  float tepi = pow(1.0 - hadap, 2.6);
  float garis = smoothstep(0.435, 0.492, segi(vP.xy * 5.2)) * smoothstep(0.12, 0.55, hadap);
  float sudut = acos(clamp(dot(normalize(vP), uTitik), -1.0, 1.0));
  float riak = exp(-pow((sudut - uRiak * 1.5) * 5.0, 2.0)) * uHantam * (1.0 - uRiak);
  float panas = exp(-sudut * sudut * 9.0) * uHantam;
  float sapu = (1.0 - smoothstep(0.0, 0.07, uBuka * 1.04 - tinggi)) * step(uBuka, 0.999);
  float a = 0.045 + tepi * 0.85 + garis * (0.13 + 0.9 * riak + 0.75 * panas) + riak * 0.22 + panas * 0.2 + sapu * 0.8;
  vec3 warna = mix(vec3(0.30, 0.86, 0.60), vec3(0.86, 1.0, 0.93), clamp(tepi * 0.6 + riak + panas + sapu, 0.0, 1.0));
  gl_FragColor = vec4(warna, clamp(a, 0.0, 1.0) * uKuat);
  #include <colorspace_fragment>
}`

/** Diorama kampung malam: ponsel pemain, server penipu, dan rekening penampung. */
export class Adegan {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private kamera = new THREE.PerspectiveCamera(34, 1, 0.1, 140)
  private buang: { dispose(): void }[] = []
  private jalur = {} as Record<JenisLangkah, { kurva: THREE.QuadraticBezierCurve3; pipa: THREE.Mesh<THREE.TubeGeometry, THREE.MeshBasicMaterial> }>
  private muatan = {} as Record<JenisLangkah, THREE.InstancedMesh>
  private layarAman!: THREE.MeshBasicMaterial
  private layarBahaya!: THREE.MeshBasicMaterial
  private lampuServer!: THREE.InstancedMesh
  private sinarServer!: THREE.PointLight
  private sinarPonsel!: THREE.PointLight
  private ponsel = new THREE.Group()
  private kontak = new THREE.Group()
  private tumpukan!: THREE.InstancedMesh
  private cincin!: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>
  private percik!: THREE.InstancedMesh
  private arahPercik: { v: THREE.Vector3; fase: number }[] = []
  private perisai = new THREE.Group()
  private bahanPerisai!: THREE.ShaderMaterial
  private penipu = new THREE.Group()
  /** Semua yang berbau penipu, disembunyikan pada adegan pesan asli. */
  private jahat: THREE.Object3D[] = []
  private rumahAsli = new THREE.Group()
  private layarSah!: THREE.MeshBasicMaterial
  private redup = 0
  private jendela!: THREE.InstancedMesh
  private dataJendela: { jauh: number; warna: THREE.Color }[] = []
  private merahJendela = -1
  private kilau: THREE.Sprite[] = []
  private langkah: Langkah[] = []
  private waktu = 0
  private awal = 0
  private terakhir = 0
  private bingkai = 0
  private lebar = 1
  private tinggi = 1
  private jarak = 12
  private fokus = new THREE.Vector3(0, 1.1, 0)
  private aktif = false
  private lambat = 0
  private rasio = 1

  constructor(
    private wadah: HTMLElement,
    private tenang: boolean,
    private saatBingkai: (b: Bingkai) => void,
    private saatLangkah: (i: number) => void,
    private ulangTerus = false,
    /** Layar pembuka: adegan memenuhi layar dan digeser supaya ada ruang untuk tulisan. */
    private lapang = false,
  ) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' })
    this.rasio = Math.min(window.devicePixelRatio || 1, 2)
    this.renderer.setPixelRatio(this.rasio)
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.16
    this.renderer.domElement.setAttribute('aria-hidden', 'true')
    wadah.appendChild(this.renderer.domElement)
    this.scene.fog = new THREE.Fog(KABUT, 13, 30)
    this.scene.background = new THREE.Color(KABUT)
    this.pantulan()
    this.bangun()
    this.sentuhan()
  }

  // ---------- Sentuhan: geser untuk memutar, ketuk untuk menyentuh perisai atau ponsel ----------
  private putarX = 0
  private putarY = 0
  private tujuX = 0
  private tujuY = 0
  private denyut = 0
  private guncang = 0
  private dampakTerakhir = ''
  private langit!: THREE.Mesh
  private pegang?: { x: number; y: number; ax: number; ay: number; jauh: number }
  private lepasSentuh = () => {}
  private sentuhan() {
    const el = this.wadah
    // Geser mendatar memutar adegan, geser tegak tetap menggulir halaman
    el.style.touchAction = 'pan-y'
    const turun = (e: PointerEvent) => { this.pegang = { x: e.clientX, y: e.clientY, ax: this.tujuX, ay: this.tujuY, jauh: 0 }; el.classList.add('dipegang') }
    const gerak = (e: PointerEvent) => {
      const p = this.pegang
      if (p) {
        const dx = e.clientX - p.x, dy = e.clientY - p.y
        p.jauh = Math.max(p.jauh, Math.hypot(dx, dy))
        this.tujuX = THREE.MathUtils.clamp(p.ax - dx * 0.006, -0.95, 0.95)
        if (e.pointerType === 'mouse') this.tujuY = THREE.MathUtils.clamp(p.ay + dy * 0.004, -0.14, 0.3)
      } else if (e.pointerType === 'mouse' && !this.tenang) {
        const k = el.getBoundingClientRect()
        // Hanya saat tetikus berada di atas adegan. Di luar itu kamera kembali sendiri ke tengah.
        if (e.clientX < k.left || e.clientX > k.right || e.clientY < k.top || e.clientY > k.bottom) { this.tujuX = 0; this.tujuY = 0; return }
        this.tujuX = -((e.clientX - k.left) / k.width - 0.5) * 0.26; this.tujuY = ((e.clientY - k.top) / k.height - 0.5) * 0.1
      }
      if (!this.aktif) this.gambar(0)
    }
    const naik = () => { if (this.pegang && this.pegang.jauh < 8) { this.denyut = 1; if (!this.tenang) this.guncang = Math.max(this.guncang, 0.25) } this.pegang = undefined; el.classList.remove('dipegang') }
    el.addEventListener('pointerdown', turun); addEventListener('pointermove', gerak, { passive: true }); addEventListener('pointerup', naik); addEventListener('pointercancel', naik)
    this.lepasSentuh = () => { el.removeEventListener('pointerdown', turun); removeEventListener('pointermove', gerak); removeEventListener('pointerup', naik); removeEventListener('pointercancel', naik) }
  }

  /** Ruang kecil bercahaya lembut yang dipantulkan kaca dan logam, supaya bendanya tidak tampak seperti plastik. */
  private pantulan() {
    const ruang = new THREE.Scene()
    const bola = new THREE.SphereGeometry(10, 24, 12)
    const langit = new THREE.MeshBasicMaterial({ color: 0x6a3a72, side: THREE.BackSide })
    const bidang = new THREE.PlaneGeometry(7, 3), putih = new THREE.MeshBasicMaterial({ color: 0xffffff }), hangat = new THREE.MeshBasicMaterial({ color: 0xffc98a })
    putih.color.multiplyScalar(7); hangat.color.multiplyScalar(3)
    const atas = new THREE.Mesh(bidang, putih); atas.position.set(-3, 7, 4); atas.lookAt(0, 0, 0)
    const samping = new THREE.Mesh(bidang, hangat); samping.position.set(8, 2, 1); samping.lookAt(0, 0, 0)
    ruang.add(new THREE.Mesh(bola, langit), atas, samping)
    const pm = new THREE.PMREMGenerator(this.renderer)
    this.scene.environment = this.catat(pm.fromScene(ruang, 0.03)).texture
    this.scene.environmentIntensity = 0.6
    pm.dispose(); for (const x of [bola, langit, bidang, putih, hangat]) x.dispose()
  }

  private catat<T extends { dispose(): void }>(x: T) { this.buang.push(x); return x }
  private bahan(warna: number, kasar = 0.7, logam = 0) {
    return this.catat(new THREE.MeshStandardMaterial({ color: warna, roughness: kasar, metalness: logam }))
  }

  private bangun() {
    const s = this.scene
    // Langit: ungu di atas, mawar, lalu jingga di cakrawala
    const langit = new THREE.Mesh(this.catat(new THREE.SphereGeometry(58, 32, 24)), this.catat(new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false, map: this.catat(kanvas(8, 512, (c) => {
      const l = c.createLinearGradient(0, 0, 0, 512)
      for (const [p, w] of [[0, '#1c1552'], [0.3, '#2c1c69'], [0.385, '#6a2c7c'], [0.435, '#b9437a'], [0.472, '#ee7257'], [0.495, '#ffae62'], [0.505, '#c65a5e'], [1, '#c65a5e']] as const) l.addColorStop(p, w)
      c.fillStyle = l; c.fillRect(0, 0, 8, 512)
    })) })))
    langit.renderOrder = -1
    this.langit = langit
    s.add(langit)
    s.add(new THREE.HemisphereLight(0xffc4b0, 0x12483a, 1.25))
    const bulan = new THREE.DirectionalLight(0xfff0dc, 2.2)
    bulan.position.set(-5, 9, 7)
    // Cahaya dari belakang memisahkan bentuk gelap dari latarnya
    const tepi = new THREE.DirectionalLight(0xff9a6a, 2.4)
    tepi.position.set(5, 5, -9)
    s.add(bulan, tepi)

    const tanahnya = this.bahan(0x0b5a41, 1); tanahnya.envMapIntensity = 0.12
    const tanah = new THREE.Mesh(this.catat(new THREE.CircleGeometry(34, 48)), tanahnya)
    tanah.rotation.x = -Math.PI / 2
    s.add(tanah)
    this.kampung()

    // Alas bundar di bawah tiap benda
    const alas = this.catat(new THREE.CylinderGeometry(1.25, 1.35, 0.16, 48))
    const bibir = this.catat(new THREE.TorusGeometry(1.27, 0.035, 8, 64))
    const bahanAlas = this.bahan(0x1d6a4b, 0.6)
    const warnaBibir: [Simpul, number][] = [['ponsel', 0xffffff], ['server', 0xff5a4a], ['rekening', 0xff5a4a]]
    for (const [n, w] of warnaBibir) {
      const a = new THREE.Mesh(alas, bahanAlas)
      a.position.set(TITIK[n].x, 0.08, TITIK[n].z)
      const b = new THREE.Mesh(bibir, this.catat(new THREE.MeshBasicMaterial({ color: w })))
      b.rotation.x = Math.PI / 2
      b.position.set(TITIK[n].x, 0.16, TITIK[n].z)
      s.add(a, b)
      if (n !== 'ponsel') this.jahat.push(a, b)
    }

    this.buatPonsel()
    this.buatServer()
    this.buatRekening()
    this.buatKontak()
    this.buatPenipu()
    this.buatPerisai()
    this.buatRumahAsli()
    this.buatSuasana()
    this.buatJalur()
  }

  private kampung() {
    let benih = 7
    const acak = () => ((benih = (benih * 16807) % 2147483647) / 2147483647)
    const rumah: { x: number; z: number; w: number; h: number; d: number; r: number }[] = []
    for (let i = 0; i < 400 && rumah.length < 74; i++) {
      const x = (acak() - 0.5) * 34, z = -4.8 - acak() * 15
      const sisi = Math.abs(x) > 6.4 && acak() < 0.45
      const zz = sisi ? -4 + acak() * 7 : z
      const w = 0.9 + acak() * 0.6, h = 0.55 + acak() * 0.35, d = 0.9 + acak() * 0.5
      if (rumah.some((q) => Math.hypot(q.x - x, q.z - zz) < 1.75)) continue
      rumah.push({ x, z: zz, w, h, d, r: (acak() - 0.5) * 0.5 })
    }
    const badan = new THREE.InstancedMesh(this.catat(new THREE.BoxGeometry(1, 1, 1)), this.bahan(0xc9d6d0, 0.95), rumah.length)
    const atapGeo = this.catat(new THREE.CylinderGeometry(0.001, 0.78, 1, 4))
    atapGeo.rotateY(Math.PI / 4)
    const atap = new THREE.InstancedMesh(atapGeo, this.bahan(0xd0694a, 0.9), rumah.length)
    const jendela = new THREE.InstancedMesh(this.catat(new THREE.PlaneGeometry(0.17, 0.2)), this.catat(new THREE.MeshBasicMaterial({ color: 0xffd36b })), rumah.length * 2)
    const o = new THREE.Object3D()
    const c = new THREE.Color()
    rumah.forEach((q, i) => {
      o.position.set(q.x, q.h / 2, q.z); o.rotation.set(0, q.r, 0); o.scale.set(q.w, q.h, q.d); o.updateMatrix()
      badan.setMatrixAt(i, o.matrix)
      badan.setColorAt(i, c.setHSL([0.42, 0.5, 0.08, 0.62][i % 4] + acak() * 0.04, 0.34, 0.5 + acak() * 0.24))
      o.position.y = q.h + 0.21; o.scale.set(q.w * 1.12, 0.42, q.d * 1.12); o.updateMatrix()
      atap.setMatrixAt(i, o.matrix)
      atap.setColorAt(i, c.setHSL(0.045 + acak() * 0.02, 0.26, 0.5 + acak() * 0.22))
      for (const k of [0, 1]) {
        const dx = (k - 0.5) * q.w * 0.5
        o.position.set(q.x + dx * Math.cos(q.r) + (q.d / 2 + 0.006) * Math.sin(q.r), q.h * 0.52, q.z - dx * Math.sin(q.r) + (q.d / 2 + 0.006) * Math.cos(q.r))
        o.scale.setScalar(1); o.updateMatrix()
        jendela.setMatrixAt(i * 2 + k, o.matrix)
        c.set(acak() < 0.72 ? 0xffd36b : 0x20463a)
        jendela.setColorAt(i * 2 + k, c)
        this.dataJendela.push({ jauh: Math.hypot(q.x - TITIK.ponsel.x, q.z - TITIK.ponsel.z), warna: c.clone() })
      }
    })
    this.jendela = jendela
    this.scene.add(badan, atap, jendela)
    this.buang.push(badan, atap, jendela)
  }

  private buatPonsel() {
    const badan = new THREE.Mesh(this.catat(new RoundedBoxGeometry(1.5, 2.75, 0.2, 5, 0.1)), this.bahan(0x1b2622, 0.22, 0.75))
    const muka = this.catat(new THREE.PlaneGeometry(1.34, 2.55))
    const aman = this.catat(kanvas(268, 510, (c) => {
      kotak(c, 0, 0, 268, 510, 0, '#e5efe9')
      kotak(c, 0, 0, 268, 74, 0, '#0b5d3f')
      kotak(c, 18, 18, 38, 38, 19, '#ffffff')
      kotak(c, 70, 28, 120, 16, 8, '#ffffff')
      kotak(c, 16, 100, 200, 84, 14, '#ffffff')
      kotak(c, 32, 120, 160, 12, 6, '#8fa79b'); kotak(c, 32, 146, 110, 12, 6, '#8fa79b')
      kotak(c, 16, 202, 214, 118, 14, '#ffffff')
      kotak(c, 32, 222, 180, 12, 6, '#8fa79b'); kotak(c, 32, 248, 140, 12, 6, '#8fa79b')
      kotak(c, 32, 276, 150, 26, 8, '#1557a8')
      kotak(c, 100, 340, 152, 56, 14, '#bfe6cf'); kotak(c, 116, 362, 110, 12, 6, '#4b7a62')
      kotak(c, 16, 446, 236, 44, 22, '#ffffff')
    }))
    const bahaya = this.catat(kanvas(268, 510, (c) => {
      kotak(c, 0, 0, 268, 510, 0, '#8e1411')
      for (let y = -40; y < 560; y += 46) { c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.moveTo(0, y); c.lineTo(268, y - 60); c.lineTo(268, y - 38); c.lineTo(0, y + 22); c.fill() }
      c.fillStyle = '#ffc629'; c.beginPath(); c.moveTo(134, 128); c.lineTo(226, 290); c.lineTo(42, 290); c.closePath(); c.fill()
      c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = '#ffc629'; c.stroke()
      kotak(c, 125, 176, 18, 62, 9, '#8e1411'); c.beginPath(); c.arc(134, 262, 11, 0, 7); c.fill()
      kotak(c, 44, 348, 180, 16, 8, '#ffffff'); kotak(c, 74, 380, 120, 16, 8, '#ffffff')
    }))
    this.layarAman = this.catat(new THREE.MeshBasicMaterial({ map: aman, toneMapped: false }))
    this.layarBahaya = this.catat(new THREE.MeshBasicMaterial({ map: bahaya, toneMapped: false, transparent: true, opacity: 0 }))
    const a = new THREE.Mesh(muka, this.layarAman); a.position.z = 0.102
    const b = new THREE.Mesh(muka, this.layarBahaya); b.position.z = 0.106
    const sah = this.catat(kanvas(268, 510, (c) => {
      kotak(c, 0, 0, 268, 510, 0, '#d6efdf')
      c.fillStyle = '#0b5d3f'; c.beginPath(); c.arc(134, 206, 82, 0, 7); c.fill()
      c.strokeStyle = '#ffffff'; c.lineWidth = 20; c.lineCap = 'round'; c.lineJoin = 'round'
      c.beginPath(); c.moveTo(96, 208); c.lineTo(124, 236); c.lineTo(174, 180); c.stroke()
      kotak(c, 44, 340, 180, 16, 8, '#0b5d3f'); kotak(c, 74, 372, 120, 16, 8, '#0b5d3f')
    }))
    this.layarSah = this.catat(new THREE.MeshBasicMaterial({ map: sah, toneMapped: false, transparent: true, opacity: 0 }))
    const d = new THREE.Mesh(muka, this.layarSah); d.position.z = 0.108
    this.ponsel.add(badan, a, b, d)
    this.ponsel.position.copy(TITIK.ponsel)
    this.ponsel.rotation.set(-0.08, 0.34, 0)
    this.sinarPonsel = new THREE.PointLight(0xffffff, 5, 6)
    this.sinarPonsel.position.set(TITIK.ponsel.x + 0.5, 1.8, TITIK.ponsel.z + 1.6)
    this.scene.add(this.ponsel, this.sinarPonsel)
  }

  private buatServer() {
    const g = new THREE.Group()
    const rak = new THREE.Mesh(this.catat(new RoundedBoxGeometry(1.7, 3, 1.1, 4, 0.07)), this.bahan(0x2a3632, 0.34, 0.7))
    rak.position.y = 1.66
    g.add(rak)
    const unit = this.catat(new RoundedBoxGeometry(1.46, 0.34, 0.1, 2, 0.03))
    const bahanUnit = this.bahan(0x46554f, 0.36, 0.7)
    const garis = this.catat(new THREE.BoxGeometry(0.62, 0.035, 0.02))
    const bahanGaris = this.bahan(0x1a2320, 0.8)
    const led = this.catat(new THREE.SphereGeometry(0.042, 10, 8))
    this.lampuServer = new THREE.InstancedMesh(led, this.catat(new THREE.MeshBasicMaterial({ toneMapped: false })), 18)
    const o = new THREE.Object3D()
    for (let i = 0; i < 6; i++) {
      const y = 0.52 + i * 0.45
      const u = new THREE.Mesh(unit, bahanUnit); u.position.set(0, y, 0.55); g.add(u)
      for (const k of [-0.06, 0.06]) { const l = new THREE.Mesh(garis, bahanGaris); l.position.set(-0.28, y + k, 0.605); g.add(l) }
      for (let k = 0; k < 3; k++) {
        o.position.set(0.28 + k * 0.14, y, 0.61); o.updateMatrix()
        this.lampuServer.setMatrixAt(i * 3 + k, o.matrix)
        this.lampuServer.setColorAt(i * 3 + k, new THREE.Color(0xff4a3a))
      }
    }
    g.add(this.lampuServer)
    this.buang.push(this.lampuServer)
    g.position.set(TITIK.server.x, 0, TITIK.server.z)
    this.sinarServer = new THREE.PointLight(0xff5a42, 10, 7)
    this.sinarServer.position.set(TITIK.server.x, 2, TITIK.server.z + 1.9)
    this.scene.add(g, this.sinarServer)
    this.jahat.push(g)
  }

  private buatRekening() {
    const g = new THREE.Group()
    const brankas = new THREE.Mesh(this.catat(new RoundedBoxGeometry(1.6, 1.5, 1.15, 4, 0.08)), this.bahan(0x5c6b65, 0.32, 0.8))
    brankas.position.set(0, 0.92, -0.25)
    const pintu = new THREE.Mesh(this.catat(new RoundedBoxGeometry(1.3, 1.2, 0.08, 3, 0.04)), this.bahan(0x84958d, 0.28, 0.8))
    pintu.position.set(0, 0.92, 0.34)
    const roda = new THREE.Mesh(this.catat(new THREE.TorusGeometry(0.2, 0.035, 10, 32)), this.bahan(0xffc629, 0.25, 0.75))
    roda.position.set(0.12, 0.95, 0.42)
    const poros = new THREE.Mesh(this.catat(new THREE.CylinderGeometry(0.07, 0.07, 0.1, 20)), roda.material)
    poros.rotation.x = Math.PI / 2; poros.position.copy(roda.position)
    g.add(brankas, pintu, roda, poros)
    const nota = this.texUang()
    this.tumpukan = new THREE.InstancedMesh(this.catat(new THREE.BoxGeometry(0.5, 0.05, 0.25)), this.catat(new THREE.MeshStandardMaterial({ map: nota, roughness: 0.8 })), 30)
    const o = new THREE.Object3D()
    for (let i = 0; i < 30; i++) {
      const tumpuk = i % 3
      o.position.set(-0.52 + tumpuk * 0.54, 0.2 + Math.floor(i / 3) * 0.052, 0.82 + (tumpuk === 1 ? 0.1 : 0))
      o.rotation.y = ((i * 37) % 10 - 5) * 0.025
      o.updateMatrix()
      this.tumpukan.setMatrixAt(i, o.matrix)
    }
    this.tumpukan.count = 3
    this.buang.push(this.tumpukan)
    g.add(this.tumpukan)
    g.position.set(TITIK.rekening.x, 0, TITIK.rekening.z)
    g.rotation.y = -0.3
    this.scene.add(g)
    this.jahat.push(g)
  }

  private uang?: THREE.CanvasTexture
  private texUang() {
    return (this.uang ??= this.catat(kanvas(160, 80, (c) => {
      kotak(c, 0, 0, 160, 80, 0, '#e4574f')
      c.strokeStyle = '#ffd9d2'; c.lineWidth = 4; c.strokeRect(6, 6, 148, 68)
      c.fillStyle = '#ffd9d2'; c.beginPath(); c.arc(80, 40, 22, 0, 7); c.fill()
      c.fillStyle = '#a82a23'; c.font = '700 24px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Rp', 80, 42)
    })))
  }

  private buatKontak() {
    const geo = this.catat(new RoundedBoxGeometry(0.46, 0.82, 0.08, 3, 0.04))
    const muka = this.catat(new THREE.PlaneGeometry(0.4, 0.74))
    const bahan = this.bahan(0x15201b, 0.4, 0.3)
    const layar = this.catat(new THREE.MeshBasicMaterial({ color: 0xd9e9e0, toneMapped: false }))
    for (let i = 0; i < 4; i++) {
      const p = new THREE.Group()
      const l = new THREE.Mesh(muka, layar); l.position.z = 0.042
      p.add(new THREE.Mesh(geo, bahan), l)
      p.position.set((i - 1.5) * 0.66, 0.44, Math.abs(i - 1.5) * -0.16)
      p.rotation.set(-0.25, (1.5 - i) * 0.12, 0)
      this.kontak.add(p)
    }
    this.kontak.position.set(TITIK.kontak.x, 0, TITIK.kontak.z)
    this.kontak.visible = false
    this.scene.add(this.kontak)
  }

  /** Sosok bertudung di samping server. Sengaja tanpa wajah: siapa pun bisa jadi penipu. */
  private buatPenipu() {
    const kain = this.bahan(0x2b2430, 0.95)
    const p: [number, number][] = [[0.62, 0], [0.6, 0.35], [0.46, 0.8], [0.36, 1.08], [0.2, 1.22], [0.001, 1.26]]
    const badan = new THREE.Mesh(this.catat(new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 28)), kain)
    const tudung = new THREE.Mesh(this.catat(new THREE.SphereGeometry(0.37, 24, 18)), kain)
    tudung.position.y = 1.42; tudung.scale.set(1, 1.12, 1.05)
    const gelap = new THREE.Mesh(this.catat(new THREE.SphereGeometry(0.27, 20, 14)), this.catat(new THREE.MeshStandardMaterial({ color: 0x1c1012, roughness: 0.9 })))
    gelap.position.set(0, 1.41, 0.15)
    const papan = new THREE.Mesh(this.catat(new RoundedBoxGeometry(0.74, 0.04, 0.46, 2, 0.02)), this.bahan(0x59655f, 0.4, 0.5))
    papan.position.set(0, 0.74, 0.66)
    const layar = new THREE.Mesh(this.catat(new RoundedBoxGeometry(0.74, 0.48, 0.03, 2, 0.02)), this.bahan(0x59655f, 0.4, 0.5))
    layar.position.set(0, 0.98, 0.9); layar.rotation.x = 0.22
    // Hanya cahaya layar laptop yang mengenai bagian bawah tudungnya
    const nyala = new THREE.Mesh(this.catat(new THREE.PlaneGeometry(0.66, 0.4)), this.catat(new THREE.MeshBasicMaterial({ color: 0xffb7a6, toneMapped: false })))
    nyala.position.set(0, 0.98, 0.882); nyala.rotation.set(-0.22, Math.PI, 0)
    const wajah = new THREE.PointLight(0xff7a5c, 1.5, 1.5); wajah.position.set(0, 1.12, 0.66)
    this.penipu.add(badan, tudung, gelap, papan, layar, nyala, wajah)
    this.penipu.position.set(TITIK.server.x - 1.62, 0, TITIK.server.z + 0.1)
    this.penipu.rotation.y = 0.12
    this.scene.add(this.penipu)
    this.jahat.push(this.penipu)
  }

  /** Rumah berlampu terang: pengirim yang memang kamu kenal. */
  private buatRumahAsli() {
    const g = this.rumahAsli
    const dinding = new THREE.Mesh(this.catat(new RoundedBoxGeometry(1.9, 1.25, 1.4, 3, 0.05)), this.bahan(0xe9f4ec, 0.9))
    dinding.position.y = 0.79
    const geo = this.catat(new THREE.CylinderGeometry(0.001, 1.62, 0.85, 4)); geo.rotateY(Math.PI / 4)
    const atap = new THREE.Mesh(geo, this.bahan(0xc0603f, 0.85)); atap.position.y = 1.84; atap.scale.z = 0.8
    const pintu = new THREE.Mesh(this.catat(new RoundedBoxGeometry(0.38, 0.74, 0.05, 2, 0.02)), this.bahan(0x1d6a4b, 0.6)); pintu.position.set(0, 0.54, 0.71)
    const terang = this.catat(new THREE.MeshBasicMaterial({ color: 0xffdf8a, toneMapped: false }))
    const kaca = this.catat(new THREE.PlaneGeometry(0.4, 0.4))
    for (const x of [-0.6, 0.6]) { const m = new THREE.Mesh(kaca, terang); m.position.set(x, 0.88, 0.711); g.add(m) }
    const alas = new THREE.Mesh(this.catat(new THREE.CylinderGeometry(1.4, 1.5, 0.16, 48)), this.bahan(0x1d6a4b, 0.6)); alas.position.y = 0.08
    const bibir = new THREE.Mesh(this.catat(new THREE.TorusGeometry(1.42, 0.035, 8, 64)), this.catat(new THREE.MeshBasicMaterial({ color: 0x8df0bd }))); bibir.rotation.x = Math.PI / 2; bibir.position.y = 0.16
    const lampu = new THREE.PointLight(0xffdf9a, 9, 6); lampu.position.set(0, 1.2, 2)
    g.add(dinding, atap, pintu, alas, bibir, lampu)
    g.position.set(TITIK.server.x + 0.9, 0, TITIK.server.z + 0.5)
    g.visible = false
    this.scene.add(g)
  }

  /** Kubah pelindung ponsel, tampil saat pemain memilih dengan aman. */
  private buatPerisai() {
    this.bahanPerisai = this.catat(new THREE.ShaderMaterial({
      vertexShader: PERISAI_VERT, fragmentShader: PERISAI_FRAG, transparent: true, depthWrite: false, toneMapped: false,
      uniforms: { uBuka: { value: 0 }, uKuat: { value: 1 }, uHantam: { value: 0 }, uRiak: { value: 0 }, uTitik: { value: new THREE.Vector3(0.6, 0.6, 0.5).normalize() } },
    }))
    this.perisai.add(new THREE.Mesh(this.catat(new THREE.SphereGeometry(PERISAI, 64, 40)), this.bahanPerisai))
    this.perisai.position.copy(TITIK.ponsel)
    this.perisai.visible = false
    this.scene.add(this.perisai)
  }

  /** Bayangan lembut, lampu jalan, dan pendar. Murah: hanya bidang dan sprite bertekstur. */
  private buatSuasana() {
    const bulat = (isi: string, tepi: string) => this.catat(kanvas(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, isi); g.addColorStop(1, tepi)
      c.fillStyle = g; c.fillRect(0, 0, 128, 128)
    }))
    const bayang = this.catat(new THREE.MeshBasicMaterial({ map: bulat('rgba(2,18,12,.75)', 'rgba(2,18,12,0)'), transparent: true, depthWrite: false }))
    const bidang = this.catat(new THREE.PlaneGeometry(1, 1))
    const jatuh = (x: number, z: number, u: number) => {
      const m = new THREE.Mesh(bidang, bayang); m.rotation.x = -Math.PI / 2; m.position.set(x + 0.18, 0.012, z - 0.1); m.scale.setScalar(u); this.scene.add(m)
      return m
    }
    jatuh(TITIK.ponsel.x, TITIK.ponsel.z, 4.2)
    this.rumahAsli.add(jatuh(0, 0, 4.4))
    for (const n of ['server', 'rekening'] as const) this.jahat.push(jatuh(TITIK[n].x, TITIK[n].z, 4.2))
    this.jahat.push(jatuh(this.penipu.position.x, this.penipu.position.z, 2.1))

    const pendar = bulat('rgba(255,255,255,1)', 'rgba(255,255,255,0)')
    const cahaya = (warna: number, x: number, y: number, z: number, u: number, o: number) => {
      const s = new THREE.Sprite(this.catat(new THREE.SpriteMaterial({ map: pendar, color: warna, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })))
      s.position.set(x, y, z); s.scale.setScalar(u); this.scene.add(s); return s
    }
    const tiang = this.catat(new THREE.CylinderGeometry(0.035, 0.05, 1.9, 8)), bahanTiang = this.bahan(0x2a4a3d, 0.7, 0.3)
    const bohlam = this.catat(new THREE.SphereGeometry(0.1, 12, 10)), bahanBohlam = this.catat(new THREE.MeshBasicMaterial({ color: 0xffe2a0, toneMapped: false }))
    for (const [x, z] of [[-5.4, -2.2], [-2.3, -4.1], [3.6, -3.9], [5.7, -1.2]]) {
      const t = new THREE.Mesh(tiang, bahanTiang); t.position.set(x, 0.95, z)
      const b = new THREE.Mesh(bohlam, bahanBohlam); b.position.set(x, 1.95, z)
      this.scene.add(t, b)
      cahaya(0xffc861, x, 1.95, z, 2.1, 0.4)
    }
    this.kilau = [cahaya(0xff4a36, TITIK.server.x, 1.9, TITIK.server.z + 0.8, 4.4, 0.2), cahaya(0xff7a5c, this.penipu.position.x, 1.12, this.penipu.position.z + 0.8, 1.2, 0.22)]

    this.percik = new THREE.InstancedMesh(this.catat(new THREE.TetrahedronGeometry(0.065)), this.catat(new THREE.MeshBasicMaterial({ toneMapped: false })), PERCIK)
    this.percik.frustumCulled = false; this.percik.visible = false
    for (let k = 0; k < PERCIK; k++) {
      const a = k * 2.39996, naik = 0.35 + ((k * 7) % 10) / 12
      this.arahPercik.push({ v: new THREE.Vector3(Math.cos(a), naik, Math.sin(a)).multiplyScalar(1.1 + ((k * 13) % 10) / 9), fase: ((k * 17) % 23) / 23 })
    }
    this.buang.push(this.percik)
    this.scene.add(this.percik)
  }

  private buatJalur() {
    const strip = this.catat(kanvas(64, 8, (c) => {
      c.clearRect(0, 0, 64, 8); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(0, 0, 64, 8)
      const g = c.createLinearGradient(0, 0, 40, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,1)')
      c.fillStyle = g; c.fillRect(0, 0, 40, 8)
    }))
    const dokumen = this.catat(kanvas(128, 160, (c) => {
      kotak(c, 0, 0, 128, 160, 0, '#e8f6ff'); kotak(c, 0, 0, 128, 34, 0, '#2c86c9')
      for (let i = 0; i < 4; i++) kotak(c, 16, 54 + i * 24, i % 2 ? 66 : 96, 11, 5, '#7bb4da')
    }))
    // Amplop: lipatan digambar di teksturnya, warnanya diberikan oleh bahannya
    const surat = this.catat(kanvas(160, 108, (c) => {
      kotak(c, 0, 0, 160, 108, 0, '#ffffff'); c.lineJoin = 'round'
      c.fillStyle = 'rgba(40,10,6,.10)'; c.beginPath(); c.moveTo(0, 108); c.lineTo(62, 50); c.lineTo(98, 50); c.lineTo(160, 108); c.fill()
      c.fillStyle = 'rgba(40,10,6,.20)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(80, 66); c.lineTo(160, 0); c.fill()
      c.strokeStyle = 'rgba(40,10,6,.45)'; c.lineWidth = 6; c.beginPath(); c.moveTo(2, 2); c.lineTo(80, 66); c.lineTo(158, 2); c.stroke()
    }))
    const kotakData = this.catat(new RoundedBoxGeometry(0.34, 0.43, 0.05, 2, 0.02))
    const lembar = this.catat(new THREE.BoxGeometry(0.56, 0.28, 0.02))
    const bola = this.catat(new THREE.OctahedronGeometry(0.15))
    const amplop = this.catat(new THREE.BoxGeometry(0.42, 0.285, 0.05))
    const bahan: Record<JenisLangkah, THREE.Material> = {
      data: new THREE.MeshBasicMaterial({ map: dokumen, toneMapped: false }),
      uang: new THREE.MeshBasicMaterial({ map: this.texUang(), toneMapped: false }),
      kendali: new THREE.MeshBasicMaterial({ color: WARNA.kendali, toneMapped: false }),
      sebar: new THREE.MeshBasicMaterial({ color: WARNA.sebar, map: surat, toneMapped: false }),
      tahan: new THREE.MeshBasicMaterial({ color: WARNA.tahan, map: surat, toneMapped: false }),
      tenang: new THREE.MeshBasicMaterial({ color: 0xeafff3, map: surat, toneMapped: false }),
    }
    const bentuk: Record<JenisLangkah, THREE.BufferGeometry> = { data: kotakData, uang: lembar, kendali: bola, sebar: amplop, tahan: amplop, tenang: amplop }
    for (const j of Object.keys(RUTE) as JenisLangkah[]) {
      const [a, b] = RUTE[j].map((n) => TITIK[n])
      const tengah = a.clone().lerp(b, 0.5)
      tengah.y += j === 'uang' ? 3 : j === 'sebar' ? 1.5 : 2.1
      if (j === 'uang') tengah.z += 1.2
      if (j === 'data') tengah.x -= 0.5
      if (j === 'kendali' || j === 'tahan' || j === 'tenang') { tengah.x -= 1.1; tengah.z += 0.8 }
      const kurva = new THREE.QuadraticBezierCurve3(a, tengah, b)
      const peta = this.catat(strip.clone())
      peta.wrapS = THREE.RepeatWrapping
      peta.repeat.set(7, 1)
      const pipa = new THREE.Mesh(
        this.catat(new THREE.TubeGeometry(kurva, 56, 0.045, 8)),
        this.catat(new THREE.MeshBasicMaterial({ color: WARNA[j], map: peta, transparent: true, opacity: 0, toneMapped: false, depthWrite: false })),
      )
      this.jalur[j] = { kurva, pipa }
      const m = new THREE.InstancedMesh(bentuk[j], this.catat(bahan[j]), JUMLAH)
      m.frustumCulled = false; m.visible = false
      this.muatan[j] = m
      this.buang.push(m)
      this.scene.add(pipa, m)
    }
    this.cincin = new THREE.Mesh(this.catat(new THREE.RingGeometry(0.86, 1, 48)), this.catat(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, toneMapped: false, depthWrite: false })))
    this.cincin.rotation.x = -Math.PI / 2
    this.scene.add(this.cincin)
  }

  ukur() {
    this.lebar = Math.max(1, this.wadah.clientWidth)
    this.tinggi = Math.max(1, this.wadah.clientHeight)
    this.renderer.setSize(this.lebar, this.tinggi, false)
    const aspek = this.lebar / this.tinggi
    this.kamera.aspect = aspek
    const setengah = Math.tan(THREE.MathUtils.degToRad(this.kamera.fov / 2))
    // Muat 9,4 satuan mendatar dan 6,2 satuan tegak di titik fokus.
    const lebarPakai = this.lapang && aspek > 1.1 ? 0.6 : 1, tinggiPakai = this.lapang && aspek <= 1.1 ? 0.52 : 1
    this.jarak = Math.max(4.7 / (setengah * aspek * lebarPakai) + 1.4, 3.1 / (setengah * tinggiPakai) + 1.2)
    if (this.lapang) this.kamera.setViewOffset(this.lebar, this.tinggi, aspek > 1.1 ? -this.lebar * 0.2 : 0, aspek > 1.1 ? -this.tinggi * 0.05 : -this.tinggi * 0.195, this.lebar, this.tinggi)
    const kabut = this.scene.fog as THREE.Fog
    kabut.near = this.jarak + 2; kabut.far = this.jarak + (this.lapang ? 24 : 21)
    this.kamera.updateProjectionMatrix()
    if (!this.aktif) this.gambar(0)
  }

  mainkan(langkah: Langkah[]) {
    this.langkah = langkah
    this.waktu = 0
    this.awal = this.tenang ? 0 : 0.7
    this.bingkaiLangkah = -1
    this.kontak.visible = langkah.some((l) => l.jenis === 'sebar')
    const damai = langkah.some((l) => l.jenis === 'tenang')
    for (const o of this.jahat) o.visible = !damai
    for (const k of this.kilau) k.visible = !damai
    this.sinarServer.visible = !damai
    this.rumahAsli.visible = damai
    this.redup = 0
    this.mulai()
  }
  /** Lompat ke satu langkah saat pemain mengetuk daftar penjelasan. */
  lompat(i: number) { this.waktu = this.awal + i * DURASI_LANGKAH + 0.01; this.mulai() }

  mulai() {
    if (this.aktif) return
    this.aktif = true
    this.terakhir = performance.now()
    this.bingkai = requestAnimationFrame(this.putar)
  }
  jeda() { this.aktif = false; cancelAnimationFrame(this.bingkai) }

  private putar = (kini: number) => {
    if (!this.aktif) return
    // Stempel waktu bingkai pertama bisa lebih tua daripada saat adegan dimulai. Selisih negatif akan melempar kamera keluar adegan.
    const nyata = Math.max(0, kini - this.terakhir) / 1000
    this.terakhir = kini
    // Perangkat lemah: turunkan resolusi sekali daripada membiarkan gerak tersendat.
    if (nyata > 0.045 && nyata < 0.5) this.lambat++
    else this.lambat = Math.max(0, this.lambat - 1)
    if (this.lambat > 24 && this.rasio > 1) { this.rasio = 1; this.renderer.setPixelRatio(1); this.ukur(); this.lambat = 0 }
    this.gambar(Math.min(nyata, 0.1))
    this.bingkai = requestAnimationFrame(this.putar)
  }

  private bingkaiLangkah = -1
  private obj = new THREE.Object3D()
  private v = new THREE.Vector3()

  private gambar(dt: number) {
    this.waktu += dt
    const total = this.langkah.length * DURASI_LANGKAH
    let t = this.waktu - this.awal
    if (this.ulangTerus && t > total + 1.2) { this.waktu = 0; this.bingkaiLangkah = -1; t = -this.awal }
    const i = this.langkah.length ? Math.min(this.langkah.length - 1, Math.max(0, Math.floor(t / DURASI_LANGKAH))) : -1
    const l = t >= 0 && i >= 0 ? this.langkah[i] : undefined
    const p = l ? jepit((t - i * DURASI_LANGKAH) / DURASI_LANGKAH) : 0
    if (l && i !== this.bingkaiLangkah) { this.bingkaiLangkah = i; this.saatLangkah(i) }

    const jam = this.waktu
    const g = this.tenang ? 0 : 1

    // Jalur dan muatan
    for (const j of Object.keys(RUTE) as JenisLangkah[]) {
      const { kurva, pipa } = this.jalur[j]
      const nyala = l?.jenis === j && !(j === 'tahan' && p > 0.72)
      const pernah = this.langkah.slice(0, Math.max(0, i)).some((q) => q.jenis === j) && t >= 0
      const target = nyala ? 1 : pernah ? 0.3 : 0
      pipa.material.opacity += (target - pipa.material.opacity) * (dt ? Math.min(1, dt * 6) : 1)
      pipa.visible = pipa.material.opacity > 0.01
      pipa.material.map!.offset.x = -jam * 0.9 * g
      const m = this.muatan[j]
      m.visible = nyala
      if (!nyala) continue
      for (let k = 0; k < JUMLAH; k++) {
        const maju = this.tenang ? (k + 0.5) / JUMLAH : p * 2.1 - k * 0.12
        const u = jepit(maju)
        const tampak = maju > 0 && maju < 1
        kurva.getPoint(halus(u) * 0.35 + u * 0.65, this.obj.position)
        const goyang = Math.sin(jam * 3 + k * 1.9) * g
        let lenyap = 1
        if (j === 'tahan') {
          // Pesan meluncur ke kubah, terpental di permukaannya, lalu jatuh
          const kena = 0.62, w = Math.min(1, u / kena)
          kurva.getPoint(w * 0.66, this.obj.position)
          if (u > kena) {
            const s = (u - kena) / (1 - kena)
            this.obj.position.x += s * (1.5 + (k % 3) * 0.5); this.obj.position.z += s * ((k % 5) - 2) * 0.55
            this.obj.position.y += s * 1.5 - s * s * 3.4
            lenyap = 1 - s * s
          }
        }
        this.obj.position.x += goyang * 0.07 + ((k % 3) - 1) * 0.14
        this.obj.position.y += Math.cos(jam * 2.6 + k * 2.3) * 0.07 * g + ((k % 2) - 0.5) * 0.16
        if (j === 'uang') this.obj.rotation.set(0.35 + goyang * 0.5, 0.2 + goyang * 0.4, goyang * 0.4 + (k - 4) * 0.06)
        else if (j === 'kendali') this.obj.rotation.set(jam * 2 * g, jam * 2.4 * g + k, 0)
        else this.obj.rotation.set(-0.1, 0.25 + goyang * 0.35, goyang * 0.12)
        this.obj.scale.setScalar(tampak ? 1.55 * Math.min(1, u * 9, (1 - u) * 9 + 0.05) * lenyap : 0.0001)
        this.obj.updateMatrix()
        m.setMatrixAt(k, this.obj.matrix)
      }
      m.instanceMatrix.needsUpdate = true
    }

    // Cincin di titik tiba
    if (l) {
      const tujuan = RUTE[l.jenis][1]
      const q = this.tenang ? 0.5 : (jam * 0.9) % 1
      this.cincin.visible = true
      this.cincin.position.set(TITIK[tujuan].x, 0.19, TITIK[tujuan].z)
      this.cincin.scale.setScalar(1.25 + q * 0.9)
      this.cincin.material.color.set(l.jenis === 'tahan' ? WARNA.tenang : WARNA[l.jenis])
      this.cincin.material.opacity = (1 - q) * jepit((p - 0.3) * 5) * 0.9
    } else this.cincin.visible = false

    // Percikan saat muatan tiba di tujuan, atau saat menghantam perisai
    const tiba = l && l.jenis !== 'tenang' ? (l.jenis === 'tahan' ? jepit((p - 0.27) * 9) * jepit((0.86 - p) * 9) : jepit((p - 0.42) * 9) * jepit((0.96 - p) * 9)) : 0
    this.percik.visible = tiba > 0.01 && !this.tenang
    if (l && this.percik.visible) {
      const titik = l.jenis === 'tahan' ? this.jalur.tahan.kurva.getPoint(0.66, this.v) : this.v.copy(TITIK[RUTE[l.jenis][1]])
      this.arahPercik.forEach(({ v, fase }, k) => {
        const s = (jam * 0.95 + fase) % 1
        this.obj.position.copy(titik).addScaledVector(v, s * 1.15)
        this.obj.position.y -= s * s * 1.7
        this.obj.rotation.set(jam * 5 + k, jam * 4, k)
        this.obj.scale.setScalar(Math.max(0.001, (1 - s) * tiba * 1.5))
        this.obj.updateMatrix()
        this.percik.setMatrixAt(k, this.obj.matrix)
      })
      ;(this.percik.material as THREE.MeshBasicMaterial).color.set(l.jenis === 'tahan' ? 0xb8ffd8 : WARNA[l.jenis])
      this.percik.instanceMatrix.needsUpdate = true
    }

    // Perisai mengembang, lalu berdenyut tiap kali dihantam
    const damai = this.langkah.some((q) => q.jenis === 'tenang')
    const lindung = damai || this.langkah.some((q) => q.jenis === 'tahan')
    this.perisai.visible = lindung
    if (lindung) {
      const u = this.bahanPerisai.uniforms
      u.uBuka.value = this.tenang ? 1 : halus(jepit(jam / 0.9))
      u.uKuat.value = damai ? 0.42 : 1
      u.uHantam.value = this.tenang ? 0 : Math.max(tiba, this.denyut)
      u.uRiak.value = (jam * 1.5) % 1
      u.uTitik.value.copy(this.jalur.tahan.kurva.getPoint(0.66, this.v)).sub(TITIK.ponsel).normalize()
    }

    // Saat menyebar ke kontak, jendela rumah di kampung ikut memerah satu per satu
    const sebar = this.langkah.findIndex((q) => q.jenis === 'sebar')
    const jangkau = sebar >= 0 && t >= 0 ? (i > sebar ? 40 : i === sebar ? jepit((p - 0.3) * 1.7) * 24 : 0) : 0
    if (Math.abs(jangkau - this.merahJendela) > 0.15 || (jangkau === 0 && this.merahJendela > 0)) {
      this.merahJendela = jangkau
      this.dataJendela.forEach((d, k) => this.jendela.setColorAt(k, d.jauh < jangkau ? this.merahnya : d.warna))
      this.jendela.instanceColor!.needsUpdate = true
    }

    // Penipu mencondong saat data masuk dan tersentak saat serangannya tertahan
    const senang = l && l.jenis !== 'tahan' && l.jenis !== 'tenang' ? jepit((p - 0.35) * 3) : 0
    this.penipu.rotation.x = senang * 0.09
    this.penipu.rotation.z = (l?.jenis === 'tahan' ? tiba * Math.sin(jam * 17) * 0.06 : Math.sin(jam * 1.1) * 0.02) * g
    this.penipu.position.y = Math.abs(Math.sin(jam * 5)) * 0.07 * senang * g
    this.kilau[0].material.opacity = 0.2 + (l?.jenis === 'data' ? tiba * 0.3 : 0) + Math.sin(jam * 3) * 0.04 * g

    // Ponsel berubah merah begitu dikendalikan, dan tetap merah sesudahnya
    const kuasa = this.langkah.findIndex((q) => q.jenis === 'kendali')
    const merah = kuasa >= 0 && t >= 0 && (i > kuasa || (i === kuasa && p > 0.45)) ? 1 : 0
    const sah = damai && (p > 0.42 || i > 0) ? 1 : 0
    this.layarSah.opacity += (sah - this.layarSah.opacity) * (dt ? Math.min(1, dt * 5) : 1)
    this.layarBahaya.opacity += (merah - this.layarBahaya.opacity) * (dt ? Math.min(1, dt * 5) : 1)
    this.sinarPonsel.color.setRGB(1, 1 - 0.75 * this.layarBahaya.opacity, 1 - 0.8 * this.layarBahaya.opacity)
    const getar = l && RUTE[l.jenis][0] === 'ponsel' && p < 0.3 ? Math.sin(jam * 46) * 0.018 * g : 0
    this.ponsel.position.set(TITIK.ponsel.x + getar, TITIK.ponsel.y + Math.sin(jam * 1.4) * 0.05 * g, TITIK.ponsel.z)
    this.ponsel.rotation.y = 0.34 + Math.sin(jam * 0.8) * 0.05 * g

    // Tumpukan uang bertambah setiap ada uang yang tiba
    let uang = 0
    this.langkah.forEach((q, n) => { if (q.jenis === 'uang' && t >= 0) uang += n < i ? 1 : n === i ? jepit((p - 0.42) * 2.2) : 0 })
    this.tumpukan.count = Math.min(30, 3 + Math.round(uang * 12))

    // Lampu server berkedip, lebih sibuk saat data masuk
    const sibuk = l && (l.jenis === 'data' || l.jenis === 'kendali')
    const c = new THREE.Color()
    for (let k = 0; k < 18; k++) {
      const hidup = this.redup < 0.5 && (this.tenang || Math.sin(jam * (sibuk ? 11 : 3.2) + k * 2.4) > -0.15)
      this.lampuServer.setColorAt(k, c.set(hidup ? (k % 3 === 2 ? 0xffc629 : 0xff4a3a) : 0x3a1512))
    }
    this.lampuServer.instanceColor!.needsUpdate = true
    // Begitu serangan tertahan, wilayah penipu ikut meredup
    const usai = l?.jenis === 'tahan' && p > 0.55
    this.redup += ((usai ? 1 : 0) - this.redup) * (dt ? Math.min(1, dt * 3) : 1)
    this.sinarServer.intensity = ((sibuk ? 22 : 11) + Math.sin(jam * 5) * 2 * g) * (1 - this.redup * 0.92)
    this.kilau[0].material.opacity *= 1 - this.redup
    this.kilau[1].material.opacity = 0.22 * (1 - this.redup)

    // Hantaman terasa: kamera berguncang sekali saat uang atau data tiba, dan saat perisai menahan serangan
    const saatIni = l && l.jenis !== 'tenang' && p > (l.jenis === 'tahan' ? 0.3 : 0.44) ? i + l.jenis : ''
    if (saatIni && saatIni !== this.dampakTerakhir) this.guncang = l!.jenis === 'uang' ? 1 : l!.jenis === 'tahan' ? 0.7 : 0.55
    this.dampakTerakhir = saatIni
    this.guncang = Math.max(0, this.guncang - dt * 1.9); this.denyut = Math.max(0, this.denyut - dt * 1.6)
    if (!this.pegang) { const pulih = Math.min(1, dt * 0.35); this.tujuX -= this.tujuX * pulih; this.tujuY -= this.tujuY * pulih }
    const ikutTangan = dt ? Math.min(1, dt * 9) : 1
    this.putarX += (this.tujuX - this.putarX) * ikutTangan; this.putarY += (this.tujuY - this.putarY) * ikutTangan
    this.ponsel.scale.setScalar(1 + Math.sin(this.denyut * Math.PI) * 0.09)

    // Kamera: mendekat di awal, lalu mengayun pelan ke arah kejadian
    const masuk = this.tenang ? 1 : halus(jepit(jam / 1.6))
    const arah = l ? this.v.copy(TITIK[RUTE[l.jenis][0]]).lerp(TITIK[RUTE[l.jenis][1]], 0.6) : this.v.set(0, 1.1, 0)
    this.fokus.lerp(this.v2.set(arah.x * (this.kamera.aspect < 1.5 ? 0.09 : 0.2), 1.45, 0.2 + arah.z * 0.06), dt ? Math.min(1, dt * 1.6) : 1)
    const putar = Math.sin(jam * 0.22) * 0.1 * g + this.putarX
    // Tiap langkah kamera maju sedikit, lalu mundur lagi untuk langkah berikutnya
    const dekat = l && g ? Math.sin(Math.min(1, p * 1.25) * Math.PI) * 0.055 : 0
    const j = this.jarak * (1.22 - 0.22 * masuk - dekat)
    const naik = (this.lapang ? 0.17 : 0.34) + this.putarY
    this.kamera.position.set(this.fokus.x + Math.sin(putar) * j * Math.cos(naik), this.fokus.y + Math.sin(naik) * j, this.fokus.z + Math.cos(putar) * j * Math.cos(naik))
    this.kamera.lookAt(this.fokus)
    const getarKamera = this.guncang * this.guncang * 0.085 * g
    this.kamera.position.x += Math.sin(jam * 61) * getarKamera; this.kamera.position.y += Math.cos(jam * 53) * getarKamera
    // Langit ikut kamera, jadi cakrawalanya selalu setinggi mata di semua ukuran layar
    this.langit.position.copy(this.kamera.position)
    this.renderer.render(this.scene, this.kamera)

    const layar = (q: THREE.Vector3, tampak: boolean): LabelPos => {
      const n = q.project(this.kamera)
      return { x: (n.x * 0.5 + 0.5) * this.lebar, y: (-n.y * 0.5 + 0.5) * this.tinggi, tampak }
    }
    const simpul = {} as Record<Simpul, LabelPos>
    for (const n of Object.keys(TITIK) as Simpul[])
      simpul[n] = layar(this.v3.copy(TITIK[n]).add(this.v2.set(0, TINGGI_LABEL[n], 0)), this.labelTampak(n, damai, usai))
    const ikut = l ? this.jalur[l.jenis].kurva.getPoint(this.tenang ? 0.5 : (RUTE[l.jenis][0] === 'server' ? 0.3 : 0.42) + 0.16 * halus(jepit(p * 1.5)), this.v3) : this.v3.set(0, 0, 0)
    this.saatBingkai({ simpul, muatan: layar(ikut, !!l && (this.tenang || (p > 0.04 && p < 0.97))) })
  }
  private merahnya = new THREE.Color(0xff4a3a)
  private labelTampak(n: Simpul, damai: boolean, usai: boolean) {
    if (n === 'ponsel') return true
    if (n === 'kontak') return this.kontak.visible
    if (n === 'rekening' && damai) return false
    return !usai
  }
  private v2 = new THREE.Vector3()
  private v3 = new THREE.Vector3()

  tutup() {
    this.jeda(); this.lepasSentuh()
    for (const b of this.buang) b.dispose()
    this.renderer.dispose()
    this.renderer.forceContextLoss()
    this.renderer.domElement.remove()
  }
}
