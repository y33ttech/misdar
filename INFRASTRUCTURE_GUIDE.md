# מדריך תשתית ופריסה מלא — פרויקט `misdar` (GitHub Pages)

מסמך זה מתאר את כל הארכיטקטורה, מבנה הקבצים, תהליך ההעלאה ל-GitHub Pages, התקנת האפליקציה על iPhone ו-Android, ודרכי הרחבה עתידיות.

---

## 1. ארכיטקטורת המערכת (Static PWA on GitHub Pages)

```
┌─────────────────────────────────────────────────────────────┐
│                    GitHub Repository                        │
│                 github.com/<user>/misdar                    │
│                                                             │
│   git push main ──▶ GitHub Actions (.github/workflows/      │
│                     deploy.yml)                             │
│                        │  1. npm ci                         │
│                        │  2. tsc --noEmit && vite build     │
│                        │  3. upload dist/ artifact          │
│                        ▼                                    │
│                 GitHub Pages CDN (HTTPS)                    │
│          https://<user>.github.io/misdar/                   │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTPS (First load + auto updates)
                         ▼
┌─────────────────────────────────────────────────────────────┐
│         מכשיר המשתמש (iPhone Safari / Android Chrome)       │
│                                                             │
│  • Service Worker (public/sw.js) ──▶ עבודה מלאה אופליין     │
│  • PWA Manifest (manifest.webmanifest) ──▶ אייקון במסך הבית  │
│  • LocalStorage ──▶ שמירת מסדר פעיל, תבניות חדרים והיסטוריה │
│  • PDF Engine (html2canvas + jsPDF) ──▶ יצירת PDF בצד הלקוח │
└─────────────────────────────────────────────────────────────┘
```

### למה ארכיטקטורה סטטית (Zero-Backend)?
1. **עלות 0 ₪** — אירוח חינמי, מהיר ומאובטח ב-HTTPS על גבי GitHub Pages.
2. **אבטחת מידע ופרטיות** — שמות חיילים ופרטי יחידה לעולם אינם נשלחים או נשמרים בשרת חיצוני; הכול נשאר מקומית על המכשיר של מבצע המסדר.
3. **עבודה ללא קליטה** — במגורים צבאיים לא תמיד יש קליטה סלולרית; ה-Service Worker שומר את האפליקציה והפונטים במטמון ומאפשר עבודה מלאה וייצוא PDF גם במצב טיסה.
4. **תאימות מלאה ל-iPhone ו-Android** — אפליקציית ווב אחת (PWA) ללא צורך ב-App Store, Google Play או חידוש רישיונות מפתחים.

---

## 2. מבנה הקבצים בפרויקט

```text
misdar/
├── .github/
│   └── workflows/
│       └── deploy.yml            # CI/CD אוטומטי לבנייה ופריסה ל-GitHub Pages
├── public/
│   ├── favicon.svg               # אייקון דפדפן וקטורי
│   ├── manifest.webmanifest      # הגדרות PWA להתקנה ב-Android ו-iOS
│   ├── sw.js                     # Service Worker לשמירה במטמון ועבודה אופליין
│   └── icons/
│       ├── apple-touch-icon.png  # אייקון 180x180 לאייפון
│       ├── icon-192.png          # אייקון 192x192 לאנדרואיד
│       └── icon-512.png          # אייקון 512x512 למסך פתיחה
├── scripts/
│   └── generate-icons.mjs        # סקריפט ליצירת אייקוני PNG אוטומטית
├── src/
│   ├── components/
│   │   ├── Header.tsx            # סרגל ניווט דו-שכבתי בסגנון מתגייסים + ניווט מובייל
│   │   ├── RoomCardEditor.tsx    # טופס חדר אינטראקטיבי (נוכחות, בינוי, לבוש, כלליות)
│   │   ├── PdfExportPanel.tsx    # בחירת תבנית דוח (מלא / בינוי / כלליות / מותאם) ותצוגת A4
│   │   ├── RosterManager.tsx     # ניהול תבנית חדרים וחיילים קבועה
│   │   ├── HistoryPanel.tsx      # ארכיון מסדרים שמורים
│   │   ├── ImportModal.tsx       # ייבוא חכם מטקסט חופשי / וואטסאפ
│   │   └── InstallModal.tsx      # הדרכת התקנה ל-iPhone ו-Android
│   ├── data/
│   │   └── presets.ts            # תגיות מהירות, נתוני פתיחה ופריסטים ל-PDF
│   ├── styles/
│   │   └── theme.css             # פלטת מתגייסים (#172635, #0495f8, #4e9f3d) + @media print
│   ├── utils/
│   │   ├── pdfGenerator.ts       # מנוע יצירת PDF רב-עמודי ב-RTL ללא חיתוך כרטיסים
│   │   ├── storage.ts            # שמירה וטעינה בטוחה מ-localStorage
│   │   └── textFormat.ts         # פענוח וייצוא טקסט בעברית (WhatsApp)
│   ├── types.ts                  # הגדרות TypeScript
│   ├── App.tsx                   # ניהול מצב וניווט ראשי
│   └── main.tsx                  # נקודת כניסה + רישום Service Worker
├── index.html                    # כותרת RTL, פונט Heebo ומטא-תגים ל-iOS/Android
├── vite.config.ts                # הגדרת build עם base יחסי ('./') לתאימות מלאה
├── tsconfig.json                 # הגדרות TypeScript
├── package.json                  # סקריפטים ותלויות
├── README.md                     # סקירה מהירה
└── INFRASTRUCTURE_GUIDE.md       # מדריך זה
```

---

## 3. פריסה שלב-אחר-שלב ב-GitHub Pages

### שלב 1: יצירת מאגר (Repository) ב-GitHub
1. היכנס לחשבון שלך ב-[github.com](https://github.com) ולחץ על **New repository**.
2. בשדה **Repository name** כתוב: `misdar`.
3. בחר **Public** (בחשבון GitHub חינמי, GitHub Pages דורש מאגר ציבורי; הנתונים עצמם אינם נשמרים במאגר אלא רק על המכשיר של כל משתמש).
4. **אל תסמן** Add a README או .gitignore (הקבצים כבר קיימים בפרויקט המקומי).
5. לחץ **Create repository**.

### שלב 2: דחיפת הקוד מהמחשב (PowerShell / Terminal)
פתח טרמינל בתוך תיקיית הפרויקט (`c:\Users\bot69\Desktop\misdar`) והרץ:

```powershell
git init
git add .
git commit -m "Initial release: misdar PWA with Mitgaisim styling and RTL PDF export"
git branch -M main
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/misdar.git
git push -u origin main
```

> החלף את `<YOUR_GITHUB_USERNAME>` בשם המשתמש שלך ב-GitHub.

### שלב 3: הפעלת GitHub Pages עם GitHub Actions
1. היכנס למאגר `misdar` ב-GitHub ולחץ על לשונית **Settings**.
2. בתפריט הצדדי לחץ על **Pages**.
3. תחת **Build and deployment → Source**, שנה את הבחירה ל-**GitHub Actions**.
4. עבור ללשונית **Actions** — תראה את ההרצה `Deploy misdar to GitHub Pages`. אם היא לא התחילה אוטומטית, לחץ עליה ובחר **Run workflow → Run workflow**.
5. לאחר כ-45–60 שניות יופיע קישור חי ומוכן לשימוש:
   ```
   https://<YOUR_GITHUB_USERNAME>.github.io/misdar/
   ```

### שלב 4: עדכונים שוטפים בעתיד
כל שינוי שתעשה בקוד ותדחוף ל-`main` ייבנה ויתעדכן אוטומטית באתר:
```powershell
git add .
git commit -m "Update templates or features"
git push
```

> **טיפ חשוב לגבי עדכון מטמון אופליין (Cache):** אם ביצעת שינוי בקבצים סטטיים בתיקיית `public/`, העלה את מספר הגרסה ב-`public/sw.js` (למשל `misdar-cache-v2`) כדי שהטלפונים ימשכו את הגרסה החדשה מיד.

---

## 4. התקנה על הטלפונים של המפקדים (iPhone & Android)

לאחר שהאתר באוויר, שלח את הקישור בקבוצת המפקדים בוואטסאפ:

- **iPhone (Safari):**
  1. פתח את הקישור בדפדפן **Safari**.
  2. לחץ על כפתור השיתוף (ריבוע עם חץ כלפי מעלה בתחתית).
  3. בחר **"הוסף למסך הבית" (Add to Home Screen)** ולחץ **הוסף**.
- **Android (Chrome):**
  1. פתח את הקישור ב-**Chrome**.
  2. לחץ על הבאנר **"התקן אפליקציה"** או דרך תפריט `⋮` ← **"הוסף למסך הבית"**.

---

## 5. אפשרויות הרחבה עתידיות (כאשר תרצו לגדול)

| שלב | צורך | פתרון מומלץ |
| :--- | :--- | :--- |
| **נוכחי (v1)** | מילוי מסדר מהנייד, ייצוא PDF מלא / בינוי / כלליות, עבודה אופליין | **GitHub Pages + LocalStorage + PWA** (מוכן ופעיל כעת) |
| **דומיין אישי** | כתובת קצרה כמו `misdar.yourdomain.co.il` | הגדרת CNAME בהגדרות GitHub Pages + רשומת DNS |
| **שיתוף בזמן אמת בין מפקדים (v2)** | מספר מפקדים ממלאים חדרים שונים בו-זמנית ומאחדים לדוח אחד | חיבור ל-**Supabase** או **Firebase Firestore** (חינמי בנפח גף/טייסת) עם התחברות בסיסית |
| **מעקב סגירת תקלות בינוי (v2)** | סימון אילו תקלות בינוי מהשבוע שעבר טופלו ואילו עדיין פתוחות | הוספת סטטוס `פתוח / בטיפול / טופל` לכל תקלת בינוי ושמירה בבסיס נתונים |
