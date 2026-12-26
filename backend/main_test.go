package main

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestHealthEndpoint(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/api/health", nil)
	rec := httptest.NewRecorder()

	handleHealth(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status 200, got %d", rec.Code)
	}
	if !strings.Contains(rec.Body.String(), `"status":"ok"`) {
		t.Fatalf("unexpected body: %s", rec.Body.String())
	}
}

func TestProfileEndpoint(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/api/profile", nil)
	rec := httptest.NewRecorder()

	handleProfile(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status 200, got %d", rec.Code)
	}
	var prof CompanyProfile
	if err := json.Unmarshal(rec.Body.Bytes(), &prof); err != nil {
		t.Fatalf("failed to decode profile JSON: %v", err)
	}
	if prof.BrandName != "Refina Collection" {
		t.Fatalf("unexpected brand name: %s", prof.BrandName)
	}
	if prof.Contact.WhatsAppNumber != "6281381157470" {
		t.Fatalf("unexpected WhatsApp number: %s", prof.Contact.WhatsAppNumber)
	}
}

func TestProductsFilterEndpoint(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/api/products?category=craft", nil)
	rec := httptest.NewRecorder()

	handleProducts(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status 200, got %d", rec.Code)
	}
	var items []ProductItem
	if err := json.Unmarshal(rec.Body.Bytes(), &items); err != nil {
		t.Fatalf("failed to decode products JSON: %v", err)
	}
	if len(items) == 0 {
		t.Fatal("expected at least 1 craft product")
	}
	for _, item := range items {
		if item.Category != "craft" {
			t.Fatalf("expected category craft, got %s", item.Category)
		}
	}
}

func TestContactEndpoint(t *testing.T) {
	payload := `{"name":"Siti","email":"siti@gmail.com","phone":"08123456789","service_type":"Custom Fashion & Craft Senada","quantity":"3 pcs","message":"Ingin pesan gamis dan pouch senada"}`
	req := httptest.NewRequest(http.MethodPost, "/api/contact", bytes.NewBufferString(payload))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	handleContact(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status 200, got %d: %s", rec.Code, rec.Body.String())
	}
	var resp ContactResponse
	if err := json.Unmarshal(rec.Body.Bytes(), &resp); err != nil {
		t.Fatalf("failed to decode contact JSON: %v", err)
	}
	if !resp.Success {
		t.Fatal("expected success=true")
	}
	if !strings.HasPrefix(resp.WhatsAppURL, "https://wa.me/6281381157470") {
		t.Fatalf("unexpected WhatsAppURL: %s", resp.WhatsAppURL)
	}
	if !strings.HasPrefix(resp.GmailComposeURL, "https://mail.google.com/mail/") {
		t.Fatalf("unexpected GmailComposeURL: %s", resp.GmailComposeURL)
	}
}
