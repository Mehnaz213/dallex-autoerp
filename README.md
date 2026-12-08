
# Dallex AutoERP — Bilingual OCR & ZATCA Lookup Assistant

<p align="center">
  A zero-LLM-cost ERP document extraction and verification assistant that processes bilingual English and Arabic VAT certificates, Commercial Registration (CR) documents, and National Address files using Tesseract OCR, rule-based normalization, duplicate-safe JSON persistence, and Playwright-based ZATCA automation.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-TypeScript-61DAFB?style=for-the-badge&logo=react" alt="React and TypeScript"/>
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=nodedotjs" alt="Node.js"/>
  <img src="https://img.shields.io/badge/Vite-Bundler-646CFF?style=for-the-badge&logo=vite" alt="Vite"/>
  <img src="https://img.shields.io/badge/Tesseract-OCR-005A9C?style=for-the-badge" alt="Tesseract OCR"/>
  <img src="https://img.shields.io/badge/Playwright-Automation-2EAD33?style=for-the-badge&logo=playwright" alt="Playwright"/>
  <img src="https://img.shields.io/badge/Cloudflare-Quick_Tunnel-F38020?style=for-the-badge&logo=cloudflare" alt="Cloudflare Tunnel"/>
  <img src="https://img.shields.io/badge/JSON-Local_Storage-gray?style=for-the-badge" alt="JSON Storage"/>
  <img src="https://img.shields.io/badge/License-MIT-purple?style=for-the-badge" alt="MIT License"/>
</p>

---

## 📖 Overview

**Dallex AutoERP** is a web application designed to extract, validate, and organize structured customer information from Saudi Arabian business documents, including:

- VAT Certificates
- Commercial Registration (CR) Certificates
- National Address Documents

The application supports PDF and image uploads and processes documents in both English and Arabic without depending on external LLM APIs or custom-trained deep learning models.

Instead of relying on token-based AI services, Dallex AutoERP combines pre-trained bilingual Tesseract OCR (`eng.traineddata` and `ara.traineddata`) with deterministic text parsing, Arabic text and numeral normalization, duplicate detection, and local JSON persistence.

The system also automates ZATCA lookup workflows using Playwright and Chromium, with support for interactive CAPTCHA handling when required.

Extracted information is presented on a review interface where users can verify fields, identify duplicate records, and merge updated information into existing customer records without generating duplicate customer codes.

The application also supports JSON export, offline verification fixtures, and temporary public HTTPS access through Cloudflare Quick Tunnel.

## ✨ Features

### 📄 Document Extraction & OCR

- Bilingual English and Arabic OCR.
- VAT certificate field extraction.
- Commercial Registration (CR) number extraction.
- 10-digit Unified National Number extraction.
- National Address field parsing.
- PDF, PNG, and JPG input support.
- Offline fixture verification using `npm run verify:offline`.

### 🔁 Duplicate Detection & Data Merging

- File hash-based duplicate detection.
- Identifier matching using VAT, CR, and Unified National Numbers.
- Normalized Arabic company name comparison.
- Repeated record warnings on the `/review` page.
- Safe upsert and merge operations.
- Preservation of existing customer codes.
- Filtering of OCR noise, form labels, and irrelevant text.

### 🌐 ZATCA Lookup & Browser Automation

- Automated ZATCA lookup using Playwright and Chromium.
- Interactive CAPTCHA support through the visible host browser.
- Same-origin `/api/*` routing.
- Temporary public HTTPS access through Cloudflare Quick Tunnel.
- Automatic support for `*.trycloudflare.com` hostnames.

### 💾 Data Persistence & Export

- Local JSON-based customer storage.
- Persistent records in `data/customers.json`.
- One-click JSON export.
- No paid LLM API tokens required.
- No cloud database fees required for the local storage setup.
- Production build and TypeScript lint checks.

---

## ⚙️ Extraction & Automation Pipeline

Dallex AutoERP uses a deterministic processing pipeline that combines bilingual OCR, rule-based extraction, data normalization, duplicate resolution, and browser automation.

### 🧠 Rule-Based Parsing & Normalization

- Converts Arabic-Indic numerals (٠–٩) into standard English digits (0–9).
- Normalizes Arabic text variations for more reliable matching.
- Extracts VAT numbers, CR numbers, and 10-digit Unified National Numbers.
- Synchronizes Unified National Number fields with legacy CR fields when applicable.
- Filters form labels, legal-form noise, and OCR layout artifacts.

### 🔍 Duplicate Detection & Resolution

- Checks incoming documents against existing records.
- Uses document hashes and business identifiers for matching.
- Compares normalized Arabic company names.
- Flags repeated entities during the review process.
- Merges newly extracted fields into existing records.
- Prevents unnecessary duplicate customer code generation.

### 🌐 ZATCA Browser Automation

- Launches Chromium through Playwright.
- Automates the ZATCA lookup workflow.
- Supports visible browser interaction when CAPTCHA verification is required.
- Handles cases where automated verification cannot proceed without human intervention.

### ⚡ Processing Flow

```text
                  USER
                    |
                    ▼
       Upload VAT / CR / National
             Address Document
                    |
                    ▼
          PDF / Image Processing
                    |
                    ▼
          Bilingual Tesseract OCR
             (English + Arabic)
                    |
                    ▼
       Rule-Based Field Extraction
                    |
                    ▼
       Arabic & Digit Normalization
                    |
                    ▼
          Duplicate Detection
        (VAT / CR / Unified Number)
                    |
                    ▼
             Review Interface
               (/review)
                    |
                    ▼
          Verify & Merge Records
                    |
                    ▼
          data/customers.json
                    |
                    ▼
              JSON Export
```

---

## 🏗️ System Architecture

```text
                       USER / TESTER
                             |
              ┌──────────────┴──────────────┐
              ▼                             ▼
       Local Browser / PC           Cloudflare Quick Tunnel
                                      (*.trycloudflare.com)
              |                             |
              └──────────────┬──────────────┘
                             |
                             ▼
                   React + TypeScript
                       Frontend
                             |
                             ▼
                    Node.js Backend
                     (localhost:3000)
                             |
          ┌──────────────────┼──────────────────┐
          ▼                  ▼                  ▼
     Tesseract OCR     Rule-Based Parser    Playwright
      (ENG + ARA)      & Duplicate Check   (ZATCA Lookup)
          |                  |                  |
          └──────────────────┼──────────────────┘
                             |
                             ▼
                    JSON Persistence
                             |
                             ▼
                  data/customers.json
                             |
                             ▼
                       JSON Export
```

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React | Frontend development |
| TypeScript | Type-safe development |
| Vite | Frontend build and development |
| Node.js | Backend runtime |
| Tesseract OCR | English and Arabic text recognition |
| `eng.traineddata` | English OCR language data |
| `ara.traineddata` | Arabic OCR language data |
| Playwright | Browser automation |
| Chromium | ZATCA lookup automation |
| Cloudflare Tunnel | Temporary public HTTPS access |
| JSON | Local customer data persistence |

---

## 📂 Project Structure

```text
dallex-autoerp/
│
├── data/
│   └── customers.json
│
├── public/
│   └── assets/
│
├── scripts/
│   ├── share-tunnel.ps1
│   └── verify-offline.ts
│
├── server/
│
├── src/
│
├── ara.traineddata
├── eng.traineddata
├── index.html
├── package.json
├── server.ts
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Mehnaz213/dallex-autoerp.git

cd dallex-autoerp
```

### 2. Install Dependencies

```bash
npm ci
```

### 3. Run Code Quality Checks

```bash
npm run lint
```

### 4. Run Offline Verification

```bash
npm run verify:offline
```

### 5. Build the Application

```bash
npm run build
```

### 6. Start the Application

```bash
npm start
```

### 7. Share Through Cloudflare Quick Tunnel

To expose the application through a temporary public HTTPS URL:

```bash
npm run share
```

The tunnel generates a temporary `trycloudflare.com` URL that can be used to access the application externally while the local application and tunnel remain running.

---

## 🔮 Future Improvements

- Advanced image preprocessing with deskewing, contrast enhancement, denoising, and upscaling.
- Expanded real-world certificate and scanned document test fixtures.
- Improved extraction rules for complex document layouts and OCR edge cases.
- Optional named Cloudflare tunnels for persistent URLs.
- Role-based access control and multi-user audit logs.
- Additional export formats such as CSV and Excel.
- Direct ERP integration through REST APIs.
- Database migration from local JSON storage to PostgreSQL or MySQL.

---

## 👩‍💻 Author

**Fathimath Mehnaaz**

Artificial Intelligence & Machine Learning Engineering Student

- **GitHub:** [Mehnaz213](https://github.com/Mehnaz213)
- **LinkedIn:** [Fathimath Mehnaaz](https://www.linkedin.com/in/fathimath-mehnaaz/)

---