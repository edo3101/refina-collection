package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"net/smtp"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"
)

type ContactInfo struct {
	WhatsAppDisplay string `json:"whatsapp_display"`
	WhatsAppNumber  string `json:"whatsapp_number"`
	WhatsAppURL     string `json:"whatsapp_url"`
	InstagramHandle string `json:"instagram_handle"`
	InstagramURL    string `json:"instagram_url"`
	GmailAddress    string `json:"gmail_address"`
	GmailComposeURL string `json:"gmail_compose_url"`
}

type OwnerInfo struct {
	Name       string `json:"name"`
	Nickname   string `json:"nickname"`
	Role       string `json:"role"`
	BirthInfo  string `json:"birth_info"`
	FamilyInfo string `json:"family_info"`
	Motivation string `json:"motivation"`
	ImageURL   string `json:"image_url"`
}

type CompanyProfile struct {
	BrandName      string      `json:"brand_name"`
	Tagline        string      `json:"tagline"`
	Established    string      `json:"established"`
	StoryHighlight string      `json:"story_highlight"`
	WorkshopImage  string      `json:"workshop_image"`
	About          []string    `json:"about"`
	Visi           string      `json:"visi"`
	Misi           []string    `json:"misi"`
	Motto          []string    `json:"motto"`
	Advantages     []Advantage `json:"advantages"`
	Address        string      `json:"address"`
	Owner          OwnerInfo   `json:"owner"`
	Contact        ContactInfo `json:"contact"`
}

type Advantage struct {
	Title       string `json:"title"`
	Description string `json:"description"`
	Badge       string `json:"badge"`
}

type ProductItem struct {
	ID          string   `json:"id"`
	Name        string   `json:"name"`
	Category    string   `json:"category"` // fashion, craft, design
	Tag         string   `json:"tag"`
	Description string   `json:"description"`
	Highlights  []string `json:"highlights"`
	AccentColor string   `json:"accent_color"`
	ImageURL    string   `json:"image_url"`
}

type EventItem struct {
	ID          string `json:"id"`
	Title       string `json:"title"`
	Type        string `json:"type"`
	Organizer   string `json:"organizer"`
	Description string `json:"description"`
	ImageURL    string `json:"image_url"`
}

type ContactRequest struct {
	Name        string `json:"name"`
	Email       string `json:"email"`
	Phone       string `json:"phone"`
	ServiceType string `json:"service_type"`
	Quantity    string `json:"quantity"`
	Message     string `json:"message"`
}

type InquiryRecord struct {
	ID          string    `json:"id"`
	Name        string    `json:"name"`
	Email       string    `json:"email"`
	Phone       string    `json:"phone"`
	ServiceType string    `json:"service_type"`
	Quantity    string    `json:"quantity"`
	Message     string    `json:"message"`
	EmailSent   bool      `json:"email_sent"`
	CreatedAt   time.Time `json:"created_at"`
}

type ContactResponse struct {
	Success         bool          `json:"success"`
	Message         string        `json:"message"`
	EmailSent       bool          `json:"email_sent"`
	Inquiry         InquiryRecord `json:"inquiry"`
	WhatsAppURL     string        `json:"whatsapp_url"`
	GmailComposeURL string        `json:"gmail_compose_url"`
	MailtoURL       string        `json:"mailto_url"`
}

var (
	inquiriesMu sync.Mutex
	inquiries   []InquiryRecord
)

func getEnv(key, fallback string) string {
	if val := strings.TrimSpace(os.Getenv(key)); val != "" {
		return val
	}
	return fallback
}

func buildGmailComposeURL(to, subject, body string) string {
	params := url.Values{}
	params.Set("view", "cm")
	params.Set("fs", "1")
	params.Set("to", to)
	if subject != "" {
		params.Set("su", subject)
	}
	if body != "" {
		params.Set("body", body)
	}
	return "https://mail.google.com/mail/?" + params.Encode()
}

func buildWhatsAppURL(number, text string) string {
	if text == "" {
		return "https://wa.me/" + number
	}
	return "https://wa.me/" + number + "?text=" + url.QueryEscape(text)
}

func getProfileData() CompanyProfile {
	gmail := getEnv("REFINA_GMAIL", "refinamardiatinamar@gmail.com")
	waNumber := "6281381157470"

	return CompanyProfile{
		BrandName:      "Refina Collection",
		Tagline:        "Product dan Custom: Fashion & Craft",
		Established:    "Februari 2018",
		StoryHighlight: "Diambil dari nama ananda Refina Chairunnisa (lahir Januari 2007), dengan doa agar namanya melalangbuana dan dikenal banyak orang melalui karya fashion & craft yang tulus.",
		WorkshopImage:  "/images/workshop_hero.jpg",
		About: []string{
			"Refina Collection adalah brand yang bergerak di bidang Fashion dan Craft, berdiri sejak Februari 2018 dengan merintis dari nol melalui jaringan teman, grup WhatsApp, serta media sosial Facebook dan Instagram.",
			"Nama brand diambil dari nama anak kami tercinta, Refina Chairunnisa, yang lahir pada Januari 2007. Ananda Refina dianugerahi sebagai anak berkebutuhan khusus (Cerebral Palsy). Walaupun tidak bisa kemana-mana dan memerlukan pendampingan, kami berharap namanya dapat terus melalangbuana dan dikenal banyak orang.",
			"Saat ini Refina Collection berfokus melayani pesanan custom baik pakaian maupun craft (totebag, aneka tas, slingbag, pouch, dan lainnya), sekaligus tetap menyediakan produk siap pakai untuk display, bazaar, dan berbagai event.",
		},
		Visi: "Menjadikan Refina Collection Brand yang dikenal dan dicari pelanggan.",
		Misi: []string{
			"Mengutamakan kepuasan pelanggan.",
			"Menerima masukan dan kritikan yang membangun.",
			"Berusaha membangun hubungan baik dengan sesama pelaku fashion dan pelanggan.",
		},
		Motto: []string{
			"Kami Berusaha Semaksimal Mungkin Untuk Membuat Customer Senang dan Nyaman",
			"Bahagia Pelanggan Adalah Bahagia Kami",
		},
		Advantages: []Advantage{
			{
				Badge:       "01 • Custom Serasi",
				Title:       "Padupadan Fashion & Craft",
				Description: "Menerima jasa custom pakaian dan craft sesuai keinginan pelanggan—memadukan busana dengan tas, pouch, dompet, maupun cadar dalam satu motif senada.",
			},
			{
				Badge:       "02 • Jemput Bola",
				Title:       "Pengukuran ke Lokasi (> 6 pcs)",
				Description: "Melayani kunjungan langsung ke lokasi pelanggan untuk pengukuran dan pengambilan bahan untuk pemesanan di atas 6 pcs (sesuai ketentuan domisili).",
			},
			{
				Badge:       "03 • Fleksibel Bahan",
				Title:       "Penyediaan Bahan Berkualitas",
				Description: "Bersedia menyediakan bahan kain pilihan (seperti Batik Depok, Dobby, Katun Toyobo, Kanvas, dan Tenun) sesuai kesepakatan minimal order.",
			},
		},
		Address: "Jl. Raya Keadilan No. 96, RT 05 RW 08, Kelurahan Rangkapan Jaya Baru, Kecamatan Pancoran Mas, Depok, Jawa Barat 16434",
		Owner: OwnerInfo{
			Name:       "Mardiatina",
			Nickname:   "Mardia",
			Role:       "Pemilik sekaligus Penjahit Fashion & Craft",
			BirthInfo:  "Lahir di Bayur, Sumatera Barat, 18 Desember 1972",
			FamilyInfo: "Anak ke-5 dari 10 bersaudara dari ayahanda Djamaan Madjid dan ibunda Chairiah",
			Motivation: "Menekuni usaha ini untuk menyalurkan bakat dan minat sehingga menghasilkan karya yang disukai oleh diri sendiri, pelanggan, dan masyarakat luas.",
			ImageURL:   "/images/img_01.jpg",
		},
		Contact: ContactInfo{
			WhatsAppDisplay: "0813-8115-7470",
			WhatsAppNumber:  waNumber,
			WhatsAppURL:     buildWhatsAppURL(waNumber, "Halo Refina Collection, saya ingin berkonsultasi mengenai pesanan Fashion / Craft."),
			InstagramHandle: "@refinacollection_bymardia",
			InstagramURL:    "https://www.instagram.com/refinacollection_bymardia?gwpx=cjl4MW8zN3ZqYWhq",
			GmailAddress:    gmail,
			GmailComposeURL: buildGmailComposeURL(gmail, "Konsultasi Pesanan Custom - Refina Collection", "Halo Ibu Mardia / Refina Collection,\n\nSaya tertarik untuk memesan produk/jasa custom Fashion & Craft.\n\nDetail kebutuhan:\n- Jenis produk:\n- Jumlah:\n- Catatan:\n\nTerima kasih."),
		},
	}
}

func getProductsData() []ProductItem {
	return []ProductItem{
		{
			ID:          "sarimbit-tenun-batik-eksklusif",
			Name:        "Sarimbit & Couple Tenun – Batik Eksklusif",
			Category:    "fashion",
			Tag:         "Koleksi Terbaru • Trunk Show",
			Description: "Setelan couple pria & wanita memadukan rompi/outer tenun etnik dan batik lurik bernuansa maroon serta hitam-cokelat yang elegan.",
			Highlights:  []string{"Desain couple pria & wanita", "Kombinasi tenun & batik lurik", "Cocok untuk acara resmi & fashion show"},
			AccentColor: "#7B2869",
			ImageURL:    "/images/fashion_tenun_batik_couple.jpg",
		},
		{
			ID:          "batik-depok-navy-lilac",
			Name:        "Busana Batik Depok Navy & Lilac",
			Category:    "fashion",
			Tag:         "Koleksi Terbaru • Batik Depok",
			Description: "Padupadan dress dan outer Batik Depok bernuansa biru navy dan ungu lilac dengan detail lipit modern yang anggun.",
			Highlights:  []string{"Motif khas Batik Depok", "Aksen warna navy & lilac", "Custom ukuran & model lengan"},
			AccentColor: "#334155",
			ImageURL:    "/images/fashion_batik_navy_purple.jpg",
		},
		{
			ID:          "batik-depok-dobby",
			Name:        "Baju Batik Depok Kombinasi Dobby",
			Category:    "fashion",
			Tag:         "Best Seller • Batik Depok",
			Description: "Tunik dan dress elegan memadukan motif khas Batik Depok dengan kain Dobby yang bertekstur lembut dan nyaman dipakai sepanjang hari.",
			Highlights:  []string{"Bisa custom ukuran", "Kombinasi Batik Depok & Dobby", "Cocok untuk acara formal & kantor"},
			AccentColor: "#A91D22",
			ImageURL:    "/images/img_20.jpg",
		},
		{
			ID:          "tunik-gamis-batik-dobby",
			Name:        "Tunik & Gamis Batik Depok",
			Category:    "fashion",
			Tag:         "Koleksi Muslimah",
			Description: "Gamis dan tunik panjang dengan perpaduan motif Batik Depok dan polos hitam/mustard yang anggun untuk acara resmi maupun harian.",
			Highlights:  []string{"Potongan syar'i & nyaman", "Kombinasi warna elegan", "Jahitan butik rapi"},
			AccentColor: "#B45309",
			ImageURL:    "/images/img_23.jpg",
		},
		{
			ID:          "outer-batik-dobby",
			Name:        "Outer Batik Depok Kombinasi Dobby",
			Category:    "fashion",
			Tag:         "Signature Outer",
			Description: "Outerwear modern tanpa lengan dengan potongan rapi dan aksen motif Batik Depok, mudah dipadupadankan untuk tampilan kasual maupun resmi.",
			Highlights:  []string{"Potongan modern & ringan", "Pilihan warna cerah & monokrom", "Tersedia untuk seragam komunitas"},
			AccentColor: "#C97B7B",
			ImageURL:    "/images/img_21.jpg",
		},
		{
			ID:          "gaun-pesta-set",
			Name:        "Gaun Pesta Set, Cadar & Dompet",
			Category:    "fashion",
			Tag:         "Custom Set Serasi",
			Description: "Paket busana pesta lengkap dengan hijab/cadar serta dompet pesta bermotif dan warna senada sesuai permintaan pelanggan.",
			Highlights:  []string{"Satu set busana + cadar + dompet", "Jahitan butik rapi", "Custom warna & detail lengan"},
			AccentColor: "#231F20",
			ImageURL:    "/images/img_05.jpg",
		},
		{
			ID:          "set-gamis-brokat-dompet",
			Name:        "Set Gamis Brokat & Dompet Senada",
			Category:    "fashion",
			Tag:         "Custom Fashion & Craft",
			Description: "Padupadan gaun pesta bernuansa rose-gold dengan rok plisket, khimar, dan dompet tangan berbahan senada.",
			Highlights:  []string{"Set lengkap baju + dompet", "Bahan brokat & plisket lembut", "Custom sesuai ukuran badan"},
			AccentColor: "#C97B7B",
			ImageURL:    "/images/img_06.jpg",
		},
		{
			ID:          "kemeja-koko-pria",
			Name:        "Kemeja & Baju Koko Custom",
			Category:    "fashion",
			Tag:         "Menswear & Seragam",
			Description: "Kemeja kerah shanghai/koko dengan detail panel motif etnik di bagian dada, nyaman untuk acara keluarga, pengajian, maupun seragam.",
			Highlights:  []string{"Katun adem & rapi", "Bisa couple dengan gamis/tunik", "Menerima order satuan & rombongan"},
			AccentColor: "#8D7B68",
			ImageURL:    "/images/img_19.jpg",
		},
		{
			ID:          "totebag-kanvas-selempang",
			Name:        "Totebag Kanvas & Tas Selempang/HP",
			Category:    "craft",
			Tag:         "Homemade Craft",
			Description: "Totebag berbahan kanvas tebal dengan aksen etnik serta tas selempang HP berlabel Refina Collection yang praktis dan stylish.",
			Highlights:  []string{"Bahan kanvas kokoh", "Dilengkapi tag kulit/kain Refina", "Cocok untuk harian & hadiah"},
			AccentColor: "#7B2869",
			ImageURL:    "/images/img_32.jpg",
		},
		{
			ID:          "totebag-kanvas-tenun",
			Name:        "Totebag Drill & Kombinasi Tenun",
			Category:    "craft",
			Tag:         "Inner Satin • 37x8x35 cm",
			Description: "Totebag kuat berbahan American drill dengan aksen kain tenun etnik dan lapisan dalam (inner) satin yang rapi.",
			Highlights:  []string{"Bahan American Drill & Tenun", "Lapisan dalam (inner) satin", "Ukuran 37 x 8 x 35 cm"},
			AccentColor: "#D97706",
			ImageURL:    "/images/img_28.jpg",
		},
		{
			ID:          "tas-selempang-pouch",
			Name:        "Tas Selempang & Aneka Pouch Motif",
			Category:    "craft",
			Tag:         "Matching Craft",
			Description: "Tas selempang, pouch serbaguna, dan dompet kain yang dapat dibuat serasi dengan motif baju yang Anda pesan.",
			Highlights:  []string{"Bisa senada dengan motif baju", "Resleting & tali kokoh", "Praktis untuk aktivitas harian"},
			AccentColor: "#A91D22",
			ImageURL:    "/images/img_29.jpg",
		},
		{
			ID:          "tas-laptop-custom",
			Name:        "Tas & Sleeve Laptop Motif Custom",
			Category:    "craft",
			Tag:         "Fungsional",
			Description: "Pelindung dan tas jinjing laptop berbusa empuk dengan pilihan motif kotak, floral, hingga etnik yang estetik dan melindungi perangkat.",
			Highlights:  []string{"Lapisan busa pelindung", "Muat berbagai ukuran laptop", "Motif unik & tidak pasaran"},
			AccentColor: "#334155",
			ImageURL:    "/images/img_30.jpg",
		},
		{
			ID:          "design-couple-sarimbit",
			Name:        "Desain Custom Couple & Seragam Formal",
			Category:    "design",
			Tag:         "Sketsa & Konsultasi Desain",
			Description: "Layanan perancangan desain eksklusif busana pria & wanita (sarimbit/couple) dengan perpaduan motif batik dan warna maroon elegan.",
			Highlights:  []string{"Konsultasi desain dari nol", "Serasi untuk pasangan & keluarga", "Eksklusif untuk acara spesial"},
			AccentColor: "#9F1239",
			ImageURL:    "/images/img_33.jpg",
		},
		{
			ID:          "design-formal-batik-toyobo",
			Name:        "Sketsa Desain Formal (Batik Depok & Toyobo)",
			Category:    "design",
			Tag:         "Sketsa & Sampel Kain",
			Description: "Rancangan busana formal wanita lengkap dengan sampel kain asli Batik Depok dan Katun Toyobo sebelum proses penjahitan.",
			Highlights:  []string{"Kombinasi Batik Depok & Katun Toyobo", "Preview sketsa sebelum dijahit", "Tersedia varian lengan panjang & pendek"},
			AccentColor: "#A91D22",
			ImageURL:    "/images/img_34.jpg",
		},
	}
}

func getEventsData() []EventItem {
	return []EventItem{
		{
			ID:          "dekranasda-expo-2025",
			Title:       "Juara I Trunk Show — Dekranasda Expo 2025",
			Type:        "Penghargaan • Juara 1 (2025)",
			Organizer:   "Depok Re-Creative Competition • Dekranasda Kota Depok",
			Description: "Meraih Juara I Trunk Show Kategori Desainer Lokal Depok dalam rangka Depok Re-Creative Competition pada Dekranasda Expo 2025.",
			ImageURL:    "/images/event_dekranasda_expo_2025.jpg",
		},
		{
			ID:          "depok-fashion-festival",
			Title:       "Depok Fashion Festival",
			Type:        "Fashion Show",
			Organizer:   "Dinas Perdagangan dan Perindustrian & Dekranasda Kota Depok",
			Description: "Berpartisipasi menampilkan karya busana Batik Depok dan padupadan craft khas Refina Collection di panggung fashion festival tingkat kota.",
			ImageURL:    "/images/img_09.jpg",
		},
		{
			ID:          "pesona-batik-depok",
			Title:       "Pesona Batik Depok",
			Type:        "Fashion Show & Showcase",
			Organizer:   "Komunitas & Pelaku Batik Kota Depok",
			Description: "Memperkenalkan koleksi tunik, outer, dan busana muslimah berbasis Batik Depok kombinasi Dobby kepada masyarakat luas.",
			ImageURL:    "/images/img_07.jpg",
		},
		{
			ID:          "dekranasda-silaturahmi",
			Title:       "Silaturahmi & Kurasi Pelaku Fashion Depok",
			Type:        "Komunitas & Workshop",
			Organizer:   "Dekranasda Kota Depok",
			Description: "Aktif membangun jejaring sesama pelaku fashion dan mempresentasikan sketsa desain serta prototipe produk craft.",
			ImageURL:    "/images/img_08.jpg",
		},
		{
			ID:          "bazaar-event-umkm",
			Title:       "Bazaar & Pameran Produk UMKM",
			Type:        "Bazaar & Event",
			Organizer:   "Berbagai Event Lokal & Komunitas",
			Description: "Menghadirkan booth display koleksi siap pakai mulai dari gamis, kemeja, totebag kanvas, tas selempang, hingga aneka pouch.",
			ImageURL:    "/images/img_12.jpg",
		},
	}
}

func corsMiddleware(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next(w, r)
	}
}

func writeJSON(w http.ResponseWriter, status int, data any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(data); err != nil {
		log.Printf("error encoding JSON: %v", err)
	}
}

func saveInquiry(record InquiryRecord) error {
	inquiriesMu.Lock()
	defer inquiriesMu.Unlock()

	inquiries = append(inquiries, record)

	dataDir := "data"
	if err := os.MkdirAll(dataDir, 0o755); err != nil {
		return err
	}
	filePath := filepath.Join(dataDir, "inquiries.json")
	payload, err := json.MarshalIndent(inquiries, "", "  ")
	if err != nil {
		return err
	}
	return os.WriteFile(filePath, payload, 0o644)
}

func trySendSMTP(to string, req ContactRequest) bool {
	host := strings.TrimSpace(os.Getenv("SMTP_HOST"))
	port := getEnv("SMTP_PORT", "587")
	user := strings.TrimSpace(os.Getenv("SMTP_USER"))
	pass := strings.TrimSpace(os.Getenv("SMTP_PASS"))
	if host == "" || user == "" || pass == "" {
		return false
	}

	subject := fmt.Sprintf("Pesan Baru Website Refina Collection - %s", req.Name)
	body := fmt.Sprintf(
		"Halo Refina Collection,\r\n\r\nAnda menerima pesan baru dari website:\r\nNama: %s\r\nEmail: %s\r\nNo. WA/Telp: %s\r\nLayanan: %s\r\nEstimasi Jumlah: %s\r\n\r\nPesan:\r\n%s\r\n",
		req.Name, req.Email, req.Phone, req.ServiceType, req.Quantity, req.Message,
	)

	msg := []byte(fmt.Sprintf("From: %s\r\nTo: %s\r\nReply-To: %s\r\nSubject: %s\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n%s",
		user, to, req.Email, subject, body))

	auth := smtp.PlainAuth("", user, pass, host)
	if err := smtp.SendMail(host+":"+port, auth, user, []string{to}, msg); err != nil {
		log.Printf("SMTP send failed: %v", err)
		return false
	}
	return true
}

func handleHealth(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "method not allowed"})
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{
		"status":  "ok",
		"service": "refina-collection-api",
	})
}

func handleProfile(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "method not allowed"})
		return
	}
	writeJSON(w, http.StatusOK, getProfileData())
}

func handleProducts(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "method not allowed"})
		return
	}
	category := strings.TrimSpace(strings.ToLower(r.URL.Query().Get("category")))
	all := getProductsData()
	if category == "" || category == "all" {
		writeJSON(w, http.StatusOK, all)
		return
	}

	filtered := make([]ProductItem, 0)
	for _, p := range all {
		if p.Category == category {
			filtered = append(filtered, p)
		}
	}
	writeJSON(w, http.StatusOK, filtered)
}

func handleEvents(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "method not allowed"})
		return
	}
	writeJSON(w, http.StatusOK, getEventsData())
}

func handleContact(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "method not allowed"})
		return
	}

	var req ContactRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "format JSON tidak valid"})
		return
	}

	req.Name = strings.TrimSpace(req.Name)
	req.Email = strings.TrimSpace(req.Email)
	req.Phone = strings.TrimSpace(req.Phone)
	req.ServiceType = strings.TrimSpace(req.ServiceType)
	req.Quantity = strings.TrimSpace(req.Quantity)
	req.Message = strings.TrimSpace(req.Message)

	if req.Name == "" || req.Message == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "nama dan pesan wajib diisi"})
		return
	}
	if req.ServiceType == "" {
		req.ServiceType = "Custom Fashion & Craft"
	}
	if req.Quantity == "" {
		req.Quantity = "-"
	}

	profile := getProfileData()
	emailSent := trySendSMTP(profile.Contact.GmailAddress, req)

	record := InquiryRecord{
		ID:          fmt.Sprintf("INQ-%d", time.Now().UnixMilli()),
		Name:        req.Name,
		Email:       req.Email,
		Phone:       req.Phone,
		ServiceType: req.ServiceType,
		Quantity:    req.Quantity,
		Message:     req.Message,
		EmailSent:   emailSent,
		CreatedAt:   time.Now(),
	}
	if err := saveInquiry(record); err != nil {
		log.Printf("warning: failed to persist inquiry: %v", err)
	}

	waText := fmt.Sprintf(
		"Halo Refina Collection, saya %s.\nLayanan: %s\nJumlah: %s\nEmail: %s\nNo. HP: %s\n\nPesan:\n%s",
		req.Name, req.ServiceType, req.Quantity, req.Email, req.Phone, req.Message,
	)
	gmailSubject := fmt.Sprintf("Pesanan %s - %s", req.ServiceType, req.Name)
	gmailBody := fmt.Sprintf(
		"Halo Refina Collection,\n\nNama: %s\nEmail: %s\nNo. WhatsApp: %s\nLayanan: %s\nEstimasi Jumlah: %s\n\nDetail Pesanan / Pertanyaan:\n%s\n\nTerima kasih.",
		req.Name, req.Email, req.Phone, req.ServiceType, req.Quantity, req.Message,
	)
	mailtoURL := fmt.Sprintf(
		"mailto:%s?subject=%s&body=%s",
		profile.Contact.GmailAddress,
		url.QueryEscape(gmailSubject),
		url.QueryEscape(gmailBody),
	)

	msg := "Pesan Anda telah tercatat. Silakan lanjutkan kirim via Gmail atau langsung chat WhatsApp."
	if emailSent {
		msg = "Pesan Anda berhasil dikirim ke Gmail Refina Collection!"
	}

	writeJSON(w, http.StatusOK, ContactResponse{
		Success:         true,
		Message:         msg,
		EmailSent:       emailSent,
		Inquiry:         record,
		WhatsAppURL:     buildWhatsAppURL(profile.Contact.WhatsAppNumber, waText),
		GmailComposeURL: buildGmailComposeURL(profile.Contact.GmailAddress, gmailSubject, gmailBody),
		MailtoURL:       mailtoURL,
	})
}

func main() {
	port := getEnv("PORT", "8080")
	mux := http.NewServeMux()

	mux.HandleFunc("/api/health", corsMiddleware(handleHealth))
	mux.HandleFunc("/api/profile", corsMiddleware(handleProfile))
	mux.HandleFunc("/api/products", corsMiddleware(handleProducts))
	mux.HandleFunc("/api/events", corsMiddleware(handleEvents))
	mux.HandleFunc("/api/contact", corsMiddleware(handleContact))

	log.Printf("Refina Collection Golang API running on http://localhost:%s", port)
	if err := http.ListenAndServe(":"+port, mux); err != nil {
		log.Fatal(err)
	}
}
