import React, { useEffect, useState } from 'react'
import {
  CheckCircle2,
  Instagram,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Scissors,
  Send,
  Sparkles,
  X,
  ZoomIn,
} from 'lucide-react'
import { ProductIllustration, TulipMark } from './components/AtelierArtwork'

const API_BASE = import.meta.env.VITE_API_URL || ''

const CATEGORY_TABS = [
  { id: 'all', label: 'Semua Karya' },
  { id: 'fashion', label: 'Fashion & Batik' },
  { id: 'craft', label: 'Craft & Tas' },
  { id: 'design', label: 'Custom Design' },
]

export default function App() {
  const [profile, setProfile] = useState(null)
  const [products, setProducts] = useState([])
  const [events, setEvents] = useState([])
  const [activeCategory, setActiveCategory] = useState('all')
  const [loading, setLoading] = useState(true)
  const [lightbox, setLightbox] = useState(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    if (!lightbox) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightbox(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightbox])

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    service_type: 'Custom Fashion & Craft Senada',
    quantity: '',
    message: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [submitResult, setSubmitResult] = useState(null)
  const [submitError, setSubmitError] = useState('')

  useEffect(() => {
    let cancelled = false
    async function loadData() {
      try {
        const [profRes, prodRes, evtRes] = await Promise.all([
          fetch(`${API_BASE}/api/profile`),
          fetch(`${API_BASE}/api/products`),
          fetch(`${API_BASE}/api/events`),
        ])
        if (!profRes.ok || !prodRes.ok || !evtRes.ok) {
          throw new Error('Gagal memuat data dari server')
        }
        const [profData, prodData, evtData] = await Promise.all([
          profRes.json(),
          prodRes.json(),
          evtRes.json(),
        ])
        if (!cancelled) {
          setProfile(profData)
          setProducts(prodData)
          setEvents(evtData)
        }
      } catch (err) {
        console.error(err)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    loadData()
    return () => {
      cancelled = true
    }
  }, [])

  const filteredProducts =
    activeCategory === 'all'
      ? products
      : products.filter((item) => item.category === activeCategory)

  const buildProductWaLink = (productName) => {
    const number = profile?.contact?.whatsapp_number || '6281381157470'
    const text = `Halo Refina Collection, saya tertarik dengan produk "${productName}". Boleh tanya detail ukuran, bahan, dan estimasi pengerjaan?`
    return `https://wa.me/${number}?text=${encodeURIComponent(text)}`
  }

  const buildProductGmailLink = (productName) => {
    const to = profile?.contact?.gmail_address || 'refinamardiatinamar@gmail.com'
    const su = `Tanya Produk: ${productName} - Refina Collection`
    const body = `Halo Ibu Mardia / Refina Collection,\n\nSaya tertarik dengan produk "${productName}".\nMohon informasi mengenai pilihan bahan, ukuran, dan estimasi harga/pengerjaan.\n\nTerima kasih.`
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      to,
    )}&su=${encodeURIComponent(su)}&body=${encodeURIComponent(body)}`
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    setSubmitError('')
    setSubmitResult(null)
    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const raw = await res.text()
      let data = null
      try {
        data = raw ? JSON.parse(raw) : null
      } catch {
        data = null
      }
      if (!res.ok || !data) {
        throw new Error(
          data?.error ||
            'Server API tidak merespons JSON. Silakan klik tombol WhatsApp atau Gmail di bawah.',
        )
      }
      setSubmitResult(data)
      setForm({
        name: '',
        email: '',
        phone: '',
        service_type: 'Custom Fashion & Craft Senada',
        quantity: '',
        message: '',
      })
    } catch (err) {
      const waNumber = profile?.contact?.whatsapp_number || '6281381157470'
      const toGmail =
        profile?.contact?.gmail_address || 'refinamardiatinamar@gmail.com'
      const summaryText = `Halo Refina Collection, saya ${form.name}.\nLayanan: ${form.service_type}\nJumlah: ${form.quantity || '-'}\nEmail: ${form.email || '-'}\nNo. HP: ${form.phone || '-'}\n\nPesan:\n${form.message}`
      const subject = `Pesanan ${form.service_type} - ${form.name}`
      setSubmitResult({
        success: true,
        message:
          'Tautan kontak siap digunakan! Silakan lanjutkan kirim via WhatsApp atau Gmail.',
        whatsapp_url: `https://wa.me/${waNumber}?text=${encodeURIComponent(summaryText)}`,
        gmail_compose_url: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
          toGmail,
        )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(summaryText)}`,
        mailto_url: `mailto:${toGmail}?subject=${encodeURIComponent(
          subject,
        )}&body=${encodeURIComponent(summaryText)}`,
      })
      console.warn('Fallback contact links generated:', err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const waUrl =
    profile?.contact?.whatsapp_url ||
    'https://wa.me/6281381157470?text=Halo%20Refina%20Collection'
  const gmailUrl =
    profile?.contact?.gmail_compose_url ||
    'https://mail.google.com/mail/?view=cm&fs=1&to=refinamardiatinamar@gmail.com'
  const gmailAddress =
    profile?.contact?.gmail_address || 'refinamardiatinamar@gmail.com'

  return (
    <div>
      {/* Navbar */}
      <header className="navbar">
        <div className="container navbar-inner">
          <a href="#top" className="brand-link">
            <TulipMark className="w-8 h-8" />
            <div>
              <span className="brand-title">Refina Collection</span>
              <span className="brand-sub">Fashion &amp; Craft • Depok</span>
            </div>
          </a>

          <nav className="nav-links" aria-label="Navigasi utama">
            <a href="#tentang">Tentang</a>
            <a href="#visi-misi">Visi &amp; Misi</a>
            <a href="#keunggulan">Keunggulan</a>
            <a href="#katalog">Katalog</a>
            <a href="#kegiatan">Kegiatan</a>
            <a href="#kontak">Kontak</a>
          </nav>

          <div className="nav-actions">
            <a
              href={gmailUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-gmail nav-btn-compact"
            >
              <Mail size={16} />
              <span>Gmail</span>
            </a>
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-wa nav-btn-compact"
            >
              <MessageCircle size={16} />
              <span>Chat WA</span>
            </a>
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="mobile-nav-drawer" aria-label="Navigasi mobile">
            <a href="#tentang" onClick={() => setMobileMenuOpen(false)}>Tentang</a>
            <a href="#visi-misi" onClick={() => setMobileMenuOpen(false)}>Visi &amp; Misi</a>
            <a href="#keunggulan" onClick={() => setMobileMenuOpen(false)}>Keunggulan</a>
            <a href="#katalog" onClick={() => setMobileMenuOpen(false)}>Katalog</a>
            <a href="#kegiatan" onClick={() => setMobileMenuOpen(false)}>Kegiatan</a>
            <a href="#kontak" onClick={() => setMobileMenuOpen(false)}>Kontak</a>
          </nav>
        )}
      </header>

      {/* Hero */}
      <main id="top">
        <section className="hero">
          <div className="hero-bg-curve" aria-hidden="true" />
          <div className="container hero-grid">
            <div>
              <span className="pill-badge">
                <Sparkles size={14} />
                Company Profile • Sejak {profile?.established || 'Februari 2018'}
              </span>
              <h1>
                Karya Jahit <span>Fashion &amp; Craft</span> Penuh Ketulusan
              </h1>
              <p className="hero-lead">
                {profile?.tagline || 'Product dan Custom: Fashion & Craft'}.
                Menghadirkan busana Batik Depok, gaun pesta, hingga tas, totebag,
                dan pouch custom yang dapat dipadupadankan serasi sesuai motif
                pilihan Anda.
              </p>

              <div className="hero-cta">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-wa"
                >
                  <MessageCircle size={18} />
                  Konsultasi via WhatsApp
                </a>
                <a
                  href={gmailUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-gmail"
                >
                  <Mail size={18} />
                  Kirim Email ke Gmail
                </a>
                <a href="#katalog" className="btn btn-outline">
                  Jelajahi Katalog
                </a>
              </div>

              <div className="hero-stats">
                <div>
                  <div className="stat-value">2018</div>
                  <div className="stat-label">Merintis dari Nol</div>
                </div>
                <div>
                  <div className="stat-value">&gt; 6 Pcs</div>
                  <div className="stat-label">Layanan Ukur ke Lokasi</div>
                </div>
                <div>
                  <div className="stat-value">100%</div>
                  <div className="stat-label">Homemade &amp; Custom</div>
                </div>
              </div>
            </div>

            <aside className="atelier-card">
              <img
                src={profile?.workshop_image || '/images/workshop_hero.jpg'}
                alt="Proses menjahit di workshop Refina Collection"
                className="atelier-workshop-img"
              />
              <div className="atelier-card-tag">Atelier &amp; Filosofi Brand</div>
              <p className="atelier-quote">
                “Nama Refina diambil dari buah hati kami, Refina Chairunnisa—agar
                namanya terus melalangbuana lewat karya yang bermanfaat dan
                dicintai pelanggan.”
              </p>
              <div className="atelier-meta-list">
                <div className="atelier-meta-item">
                  <Scissors size={18} color="#A91D22" />
                  <span>
                    <strong>Owner &amp; Penjahit:</strong>{' '}
                    {profile?.owner?.name || 'Mardiatina'} (
                    {profile?.owner?.nickname || 'Mardia'})
                  </span>
                </div>
                <div className="atelier-meta-item">
                  <MapPin size={18} color="#7B2869" />
                  <span>
                    {profile?.address ||
                      'Jl. Raya Keadilan No. 96, RT 05 RW 08, Rangkapan Jaya Baru, Pancoran Mas, Depok'}
                  </span>
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* Tentang & Owner */}
        <section id="tentang" className="section section-soft">
          <div className="container">
            <div className="section-header">
              <div className="section-eyebrow">Tentang Kami</div>
              <h2 className="section-title">
                Cerita di Balik Refina Collection
              </h2>
              <p className="section-subtitle">
                Perjalanan ketekunan, cinta keluarga, dan dedikasi dalam setiap
                helai jahitan busana maupun kerajinan tangan.
              </p>
            </div>

            <div className="story-grid">
              <div className="card">
                <h3 style={{ fontSize: '1.7rem', marginTop: 0 }}>
                  Jejak Langkah &amp; Makna Nama
                </h3>
                {(profile?.about || []).map((paragraph, idx) => (
                  <p
                    key={idx}
                    style={{ color: 'var(--muted)', marginBottom: '1rem' }}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              <div className="card">
                <div className="owner-header">
                  <img
                    src={profile?.owner?.image_url || '/images/img_01.jpg'}
                    alt="Mardiatina - Owner Refina Collection"
                    className="owner-photo"
                  />
                  <div>
                    <div className="section-eyebrow" style={{ marginBottom: 2 }}>
                      Owner &amp; Master Penjahit
                    </div>
                    <h3 style={{ fontSize: '1.65rem', margin: 0 }}>
                      {profile?.owner?.name || 'Mardiatina'} (Ibu{' '}
                      {profile?.owner?.nickname || 'Mardia'})
                    </h3>
                  </div>
                </div>

                <p style={{ color: 'var(--muted)' }}>
                  <strong>{profile?.owner?.role}</strong>
                </p>
                <p style={{ color: 'var(--muted)' }}>
                  {profile?.owner?.birth_info}. {profile?.owner?.family_info}.
                </p>
                <p style={{ color: 'var(--muted)', marginBottom: 0 }}>
                  {profile?.owner?.motivation}
                </p>

                <div className="workshop-strip">
                  <img
                    src="/images/img_03.jpg"
                    alt="Pemotongan pola bahan di workshop Refina Collection"
                  />
                  <img
                    src="/images/img_04.jpg"
                    alt="Contoh custom setelan fashion dan craft senada"
                  />
                </div>
              </div>
            </div>

            {/* Visi & Misi Section */}
            <div id="visi-misi" style={{ marginTop: '3rem' }}>
              <div className="section-eyebrow">Arah &amp; Komitmen Kami</div>
              <h3 className="section-title" style={{ fontSize: '2.1rem' }}>
                Visi &amp; Misi Refina Collection
              </h3>
              <div className="visi-misi-section-grid">
                <div className="visi-card-lg">
                  <span className="adv-badge">VISI</span>
                  <p
                    className="font-serif"
                    style={{
                      fontSize: '1.6rem',
                      fontWeight: 600,
                      lineHeight: 1.35,
                      margin: '0.4rem 0 0',
                      color: 'var(--ink)',
                    }}
                  >
                    “
                    {profile?.visi ||
                      'Menjadikan Refina Collection Brand yang dikenal dan dicari pelanggan.'}
                    ”
                  </p>
                </div>
                <div className="misi-card-lg">
                  <span
                    className="adv-badge"
                    style={{ color: 'var(--plum)', background: '#f5e9f3' }}
                  >
                    MISI
                  </span>
                  <ul className="misi-list" style={{ fontSize: '1rem', color: 'var(--ink)' }}>
                    {(profile?.misi || [
                      'Mengutamakan kepuasan pelanggan.',
                      'Menerima masukan dan kritikan yang membangun.',
                      'Berusaha membangun hubungan baik dengan sesama pelaku fashion dan pelanggan.',
                    ]).map((item, idx) => (
                      <li key={idx} style={{ marginBottom: '0.6rem' }}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Keunggulan */}
        <section id="keunggulan" className="section">
          <div className="container">
            <div className="section-header">
              <div className="section-eyebrow">Keunggulan Layanan</div>
              <h2 className="section-title">
                Mengapa Memilih Custom di Refina Collection?
              </h2>
              <p className="section-subtitle">
                Fleksibilitas desain, keserasian motif antara pakaian dan craft,
                serta pelayanan personal langsung kepada pelanggan.
              </p>
            </div>

            <div className="advantages-grid">
              {(profile?.advantages || []).map((adv, idx) => (
                <article key={idx} className="adv-card">
                  <span className="adv-badge">{adv.badge}</span>
                  <h3>{adv.title}</h3>
                  <p>{adv.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Katalog */}
        <section id="katalog" className="section section-soft">
          <div className="container">
            <div className="section-header">
              <div className="section-eyebrow">Katalog &amp; Portofolio</div>
              <h2 className="section-title">
                Koleksi Fashion, Craft &amp; Custom Design
              </h2>
              <p className="section-subtitle">
                Pilih kategori untuk melihat contoh produk. Klik tombol WhatsApp
                atau Gmail pada kartu produk untuk langsung berkonsultasi.
              </p>
            </div>

            <div className="filter-tabs" role="tablist" aria-label="Filter kategori produk">
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`tab-btn ${activeCategory === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveCategory(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {loading ? (
              <p style={{ color: 'var(--muted)' }}>Memuat katalog produk...</p>
            ) : (
              <div className="products-grid">
                {filteredProducts.map((item) => (
                  <article key={item.id} className="product-card">
                    <div>
                      {item.image_url ? (
                        <div
                          className="product-img-wrap"
                          style={{ position: 'relative', cursor: 'pointer' }}
                          onClick={() =>
                            setLightbox({
                              src: item.image_url,
                              badge: item.tag,
                              title: item.name,
                              description: item.description,
                              highlights: item.highlights,
                            })
                          }
                        >
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="product-img"
                            loading="lazy"
                          />
                          <span className="zoom-hint">
                            <ZoomIn size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                            Perbesar
                          </span>
                        </div>
                      ) : (
                        <ProductIllustration
                          category={item.category}
                          accentColor={item.accent_color}
                        />
                      )}
                      <span className="product-tag">{item.tag}</span>
                      <h3>{item.name}</h3>
                      <p className="product-desc">{item.description}</p>
                      <ul className="product-highlights">
                        {(item.highlights || []).map((hl, i) => (
                          <li key={i}>
                            <CheckCircle2 size={14} color="#128c7e" />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="product-actions">
                      <a
                        href={buildProductWaLink(item.name)}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-wa btn-sm"
                      >
                        <MessageCircle size={14} />
                        Pesan WA
                      </a>
                      <a
                        href={buildProductGmailLink(item.name)}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-gmail btn-sm"
                      >
                        <Mail size={14} />
                        Gmail
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Kegiatan & Fashion Show */}
        <section id="kegiatan" className="section">
          <div className="container">
            <div className="section-header">
              <div className="section-eyebrow">Jejak Prestasi &amp; Pameran</div>
              <h2 className="section-title">
                Kegiatan, Fashion Show &amp; Bazaar
              </h2>
              <p className="section-subtitle">
                Aktif berpartisipasi dalam ajang fashion show, kurasi Dekranasda,
                dan bazaar UMKM di Kota Depok.
              </p>
            </div>

            <div className="events-grid">
              {events.map((evt) => (
                <article key={evt.id} className="event-card">
                  {evt.image_url && (
                    <div
                      className="event-img-wrap"
                      onClick={() =>
                        setLightbox({
                          src: evt.image_url,
                          badge: evt.type,
                          title: evt.title,
                          subtitle: evt.organizer,
                          description: evt.description,
                        })
                      }
                    >
                      <img
                        src={evt.image_url}
                        alt={evt.title}
                        className="event-img"
                        loading="lazy"
                      />
                      <span className="zoom-hint">
                        <ZoomIn size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                        Klik untuk detail
                      </span>
                    </div>
                  )}
                  <div className="event-type">{evt.type}</div>
                  <h3>{evt.title}</h3>
                  <div className="event-org">{evt.organizer}</div>
                  <p>{evt.description}</p>
                </article>
              ))}
            </div>

            <div style={{ marginTop: '2.8rem' }}>
              <div className="section-eyebrow">Galeri Dokumentasi PDF</div>
              <h3 className="section-title" style={{ fontSize: '1.9rem' }}>
                Dokumentasi Fashion Show, Komunitas &amp; Bazaar
              </h3>
              <div className="gallery-grid">
                {[
                  { src: '/images/trophy_juara1_2025.jpg', caption: 'Piala Juara I Trunk Show Desainer Lokal Depok 2025', detail: 'Penghargaan Juara I Trunk Show Kategori Desainer Lokal Depok dalam rangka Depok Re-Creative Competition — Dekranasda Expo 2025.' },
                  { src: '/images/award_juara1_2025.jpg', caption: 'Penghargaan Juara 1 Dekranasda Expo 2025', detail: 'Piagam penghargaan Juara 1 senilai Rp 3.000.000,- pada ajang Trunk Show Kategori Desainer Lokal Depok, Dekranasda Expo 2025.' },
                  { src: '/images/showcase_mardia_models.jpg', caption: 'Ibu Mardia bersama Model Koleksi Tenun & Batik', detail: 'Ibu Mardiatina (Mardia) bersama empat model memperagakan koleksi sarimbit tenun etnik dan batik lurik custom.' },
                  { src: '/images/showcase_mardia_duo.jpg', caption: 'Ibu Mardia bersama Model Busana Tenun & Lurik', detail: 'Ibu Mardia bersama dua model busana muslimah outer tenun merah-hitam dan batik lurik cokelat.' },
                  { src: '/images/img_10.jpg', caption: 'Silaturahmi Komunitas Fesyen Depok', detail: 'Kegiatan silaturahmi dan showcase bersama Komunitas Fesyen Kota Depok.' },
                  { src: '/images/img_11.jpg', caption: 'Workshop & Foto Bersama Anggota', detail: 'Aktivitas workshop, diskusi desain, dan kebersamaan pelaku fashion lokal Depok.' },
                  { src: '/images/img_14.jpg', caption: 'Bazaar Outdoor Busana & Outer Batik', detail: 'Display produk fashion & craft Refina Collection di tenda bazaar outdoor.' },
                  { src: '/images/img_16.jpg', caption: 'Booth Pameran Baju & Koko Custom', detail: 'Ibu Mardia di booth pameran menampilkan koleksi baju koko, gamis, dan batik.' },
                  { src: '/images/img_13.jpg', caption: 'Display Rak Tas & Totebag Craft', detail: 'Koleksi totebag batik, kanvas, dan tas selempang buatan Refina Collection.' },
                  { src: '/images/img_15.jpg', caption: 'Ibu Mardia di Booth Display Craft', detail: 'Menjaga booth pameran produk craft tas dan pouch homemade.' },
                  { src: '/images/img_17.jpg', caption: 'Produk Display Bazaar & Event', detail: 'Penataan produk kemeja batik dan tas serasi pada meja display bazaar.' },
                  { src: '/images/img_18.jpg', caption: 'Koleksi Seragam & Busana Komunitas', detail: 'Pesanan seragam komunitas bermotif floral navy-putih hasil jahitan Refina Collection.' },
                ].map((photo, idx) => (
                  <figure
                    key={idx}
                    className="gallery-item"
                    style={{ margin: 0 }}
                    onClick={() =>
                      setLightbox({
                        src: photo.src,
                        badge: 'Dokumentasi Refina Collection',
                        title: photo.caption,
                        description: photo.detail,
                      })
                    }
                  >
                    <div style={{ position: 'relative' }}>
                      <img src={photo.src} alt={photo.caption} loading="lazy" />
                      <span className="zoom-hint">
                        <ZoomIn size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                        Perbesar
                      </span>
                    </div>
                    <figcaption className="gallery-caption">{photo.caption}</figcaption>
                  </figure>
                ))}
              </div>
            </div>

            <div className="motto-banner">
              {(profile?.motto || [
                'Kami Berusaha Semaksimal Mungkin Untuk Membuat Customer Senang dan Nyaman',
                'Bahagia Pelanggan Adalah Bahagia Kami',
              ]).map((line, i) => (
                <p key={i}>“{line}”</p>
              ))}
            </div>
          </div>
        </section>

        {/* Kontak & Form */}
        <section id="kontak" className="section section-soft">
          <div className="container">
            <div className="section-header">
              <div className="section-eyebrow">Hubungi Kami</div>
              <h2 className="section-title">
                Pesan Custom via Gmail atau WhatsApp
              </h2>
              <p className="section-subtitle">
                Isi formulir di bawah ini atau hubungi langsung melalui kanal
                resmi Refina Collection.
              </p>
            </div>

            <div className="contact-grid">
              <div className="contact-channels">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="channel-card"
                >
                  <div className="channel-icon wa">
                    <MessageCircle size={22} />
                  </div>
                  <div>
                    <strong>WhatsApp (wa.me)</strong>
                    <div style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                      {profile?.contact?.whatsapp_display || '0813-8115-7470'} —
                      Klik untuk langsung chat
                    </div>
                  </div>
                </a>

                <a
                  href={gmailUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="channel-card"
                >
                  <div className="channel-icon gmail">
                    <Mail size={22} />
                  </div>
                  <div>
                    <strong>Gmail Resmi</strong>
                    <div style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                      {gmailAddress} — Klik untuk buka Gmail Compose
                    </div>
                  </div>
                </a>

                <a
                  href={
                    profile?.contact?.instagram_url ||
                    'https://www.instagram.com/refinacollection_bymardia?gwpx=cjl4MW8zN3ZqYWhq'
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="channel-card"
                >
                  <div className="channel-icon ig">
                    <Instagram size={22} />
                  </div>
                  <div>
                    <strong>Instagram</strong>
                    <div style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                      {profile?.contact?.instagram_handle || '@refinacollection_bymardia'}
                    </div>
                  </div>
                </a>

                <div className="channel-card">
                  <div className="channel-icon loc">
                    <MapPin size={22} />
                  </div>
                  <div>
                    <strong>Alamat Workshop</strong>
                    <div style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                      {profile?.address ||
                        'Jl. Raya Keadilan No. 96, RT 05 RW 08, Kel. Rangkapan Jaya Baru, Kec. Pancoran Mas, Depok 16434'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="card">
                <h3 style={{ fontSize: '1.65rem', marginTop: 0, marginBottom: '1rem' }}>
                  Formulir Konsultasi &amp; Order
                </h3>
                <form onSubmit={handleSubmit}>
                  <div className="form-grid">
                    <div className="form-group">
                      <label htmlFor="name">Nama Lengkap *</label>
                      <input
                        id="name"
                        type="text"
                        required
                        placeholder="Contoh: Siti Rahmawati"
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="phone">No. WhatsApp / Telepon</label>
                      <input
                        id="phone"
                        type="tel"
                        placeholder="0812xxxxxxxx"
                        value={form.phone}
                        onChange={(e) =>
                          setForm({ ...form, phone: e.target.value })
                        }
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="email">Alamat Email / Gmail</label>
                      <input
                        id="email"
                        type="email"
                        placeholder="nama@gmail.com"
                        value={form.email}
                        onChange={(e) =>
                          setForm({ ...form, email: e.target.value })
                        }
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="quantity">Estimasi Jumlah (Pcs)</label>
                      <input
                        id="quantity"
                        type="text"
                        placeholder="Misal: 1 set / 10 pcs"
                        value={form.quantity}
                        onChange={(e) =>
                          setForm({ ...form, quantity: e.target.value })
                        }
                      />
                    </div>

                    <div className="form-group full">
                      <label htmlFor="service_type">Jenis Layanan</label>
                      <select
                        id="service_type"
                        value={form.service_type}
                        onChange={(e) =>
                          setForm({ ...form, service_type: e.target.value })
                        }
                      >
                        <option value="Custom Fashion & Craft Senada">
                          Custom Fashion &amp; Craft Senada
                        </option>
                        <option value="Baju / Outer Batik Depok Dobby">
                          Baju / Outer Batik Depok Dobby
                        </option>
                        <option value="Gaun Pesta Set, Cadar & Dompet">
                          Gaun Pesta Set, Cadar &amp; Dompet
                        </option>
                        <option value="Totebag, Tas Selempang, Pouch & Laptop Sleeve">
                          Totebag, Tas Selempang, Pouch &amp; Laptop Sleeve
                        </option>
                        <option value="Seragam / Pengukuran ke Lokasi (> 6 pcs)">
                          Seragam / Pengukuran ke Lokasi (&gt; 6 pcs)
                        </option>
                      </select>
                    </div>

                    <div className="form-group full">
                      <label htmlFor="message">Detail Pesanan / Pertanyaan *</label>
                      <textarea
                        id="message"
                        rows={4}
                        required
                        placeholder="Ceritakan model, ukuran, bahan, atau motif yang diinginkan..."
                        value={form.message}
                        onChange={(e) =>
                          setForm({ ...form, message: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div style={{ marginTop: '1.2rem' }}>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={submitting}
                    >
                      <Send size={16} />
                      {submitting ? 'Mengirim...' : 'Kirim & Buat Tautan Kontak'}
                    </button>
                  </div>
                </form>

                {submitError && (
                  <div className="form-feedback error">{submitError}</div>
                )}

                {submitResult && (
                  <div className="form-feedback">
                    <strong>{submitResult.message}</strong>
                    <div className="feedback-actions">
                      <a
                        href={submitResult.whatsapp_url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-wa btn-sm"
                      >
                        <MessageCircle size={15} />
                        Lanjut Chat ke wa.me
                      </a>
                      <a
                        href={submitResult.gmail_compose_url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-gmail btn-sm"
                      >
                        <Mail size={15} />
                        Buka di Gmail
                      </a>
                      <a href={submitResult.mailto_url} className="btn btn-outline btn-sm">
                        Aplikasi Email Default
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          <strong>Refina Collection</strong> — Product dan Custom: Fashion &amp;
          Craft • Jl. Raya Keadilan No. 96, Pancoran Mas, Depok • WhatsApp:{' '}
          081381157470 • IG: @refinacollection_bymardia
        </div>
      </footer>

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
        >
          <div className="lightbox-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close"
              aria-label="Tutup pratinjau"
              onClick={() => setLightbox(null)}
            >
              <X size={20} />
            </button>
            <div className="lightbox-img-box">
              <img src={lightbox.src} alt={lightbox.title} />
            </div>
            <div className="lightbox-body">
              {lightbox.badge && (
                <div className="event-type" style={{ marginBottom: 4 }}>
                  {lightbox.badge}
                </div>
              )}
              <h3 style={{ fontSize: '1.7rem', margin: '0 0 0.35rem' }}>
                {lightbox.title}
              </h3>
              {lightbox.subtitle && (
                <div className="event-org" style={{ marginBottom: '0.6rem' }}>
                  {lightbox.subtitle}
                </div>
              )}
              {lightbox.description && (
                <p style={{ color: 'var(--muted)', margin: 0 }}>
                  {lightbox.description}
                </p>
              )}
              {lightbox.highlights && lightbox.highlights.length > 0 && (
                <ul className="product-highlights" style={{ marginTop: '0.9rem', marginBottom: 0 }}>
                  {lightbox.highlights.map((hl, i) => (
                    <li key={i}>
                      <CheckCircle2 size={14} color="#128c7e" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Quick Contact */}
      <div className="floating-dock" aria-label="Kontak cepat">
        <a
          href={gmailUrl}
          target="_blank"
          rel="noreferrer"
          className="floating-btn gmail"
          title="Hubungi via Gmail"
        >
          <Mail size={22} />
        </a>
        <a
          href={waUrl}
          target="_blank"
          rel="noreferrer"
          className="floating-btn wa"
          title="Chat WhatsApp wa.me/6281381157470"
        >
          <MessageCircle size={22} />
        </a>
      </div>
    </div>
  )
}
