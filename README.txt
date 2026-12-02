AssignmentPro — shared server edition (CREATED BY ZEEYO)

WHY THIS EDITION
  Teachers and students on DIFFERENT devices share one real database, so a student can join
  a teacher's class with the 6-8 digit code from any phone or computer.

RUN IT ON YOUR COMPUTER
  Install Node.js 20 or newer (https://nodejs.org), then:
    Mac/Linux: double-click start-mac-linux.command   (or:  node server.mjs)
    Windows:   double-click start-windows.bat
  Open http://localhost:8080 . Data is saved in the "data" folder next to server.mjs — back it up.

PUT IT ON THE WEB (assignmentpro.edu.smartmathpro.app)
  Use any host that runs Node or Docker and gives you a persistent disk (Railway, Fly.io, Render,
  a VPS...). Start command:  node server.mjs   Environment:  PORT (given by the host),
  DATA_DIR=<path of the persistent disk>.  A Dockerfile is included.
  Then add a CNAME:  name "assignmentpro.edu"  ->  the address your host gives you.
  (Static-only hosts such as Netlify Drop / GitHub Pages cannot run the shared database.)
  Students and teachers must use the https:// address: microphone recording and Google sign-in
  only work on https:// or http://localhost.

GOOGLE SIGN-IN (Error 400: origin_mismatch)
  Google Cloud Console -> APIs & Services -> Credentials -> your OAuth client ->
  Authorized JavaScript origins -> add EVERY address you use, exactly, no trailing slash:
     http://localhost:8080
     https://assignmentpro.edu.smartmathpro.app
  Your client ID is already in index.html (search OAUTH_CONFIG). No secret key is needed or stored.
  If the OAuth consent screen is in "Testing", add your Gmail under Test users.

CLASS CODES
  Every class gets a random unique 6-8 digit number. Teachers can copy it or regenerate it
  (students, assignments and grades are kept). Old letter-codes are converted automatically.

LIMITS (honest notes)
  The database is a JSON file written atomically: ideal for a school, a few hundred users.
  For thousands of simultaneous users move to PostgreSQL.

STATIC HOSTING (optional): the folder "static-hosting" holds CNAME / Caddyfile / _headers / vercel.json.
Copy them next to index.html only if you must use a static host (single-device mode, no shared classes).
The file index.html also works by itself: double-click it to open AssignmentPro on one device.

DEPLOY ON RAILWAY (shared Postgres database)
  See RAILWAY.md for the step-by-step guide. Files: Dockerfile, railway.json, pg-api.mjs.
  Set DATABASE_URL (reference to Railway's Postgres) and the server stores everything there.

LANGUAGES
  English, Oʻzbek, Русский, Deutsch, Español and العربية (Arabic, shown right-to-left). Pick one with
  the flag button (sidebar or top bar), the buttons under the sign-in card, or Account → Language.
  The choice is remembered per browser.
  Translations live in i18n/src/*.mjs (Uzbek, Russian, German, Spanish) and i18n/ar/*.mjs (Arabic);
  after editing them run:  node i18n/build.mjs   (it refuses to finish if any phrase lacks Arabic,
  and writes i18n/uz.json, ru.json, de.json, es.json, ar.json, which the server sends to the browser).
  Names, titles, answers, messages and the Quran text itself are never translated.

ACCOUNTS: STUDENT, TEACHER, PARENT
  The account type is chosen at sign-up (email or Google) and cannot be changed later.
  Parents: a student opens Account → Parent access and gives the 8-character parent code to a parent.
  The parent signs up as "Parent", enters the code, and sees that child's report card (every grade
  in every assignment, teacher feedback, missing work, Quran progress) and gets a notification when
  work is graded. Parents cannot see messages or open class pages. Students can remove a parent or
  make a new code at any time.

REPORT CARDS
  Students: sidebar → Grades (or "My grades" on the dashboard). Teachers: Students → a student →
  Report card. Each one can be printed or saved as PDF.

VOICE MESSAGES
  Teachers can record a voice message (up to 5 minutes) in Messages with the microphone button
  next to Send. Students play it in the chat. Needs https:// (or localhost) for the microphone.

LIBRARY (KUTUBXONA)
  Sidebar (computer) and bottom bar (phone/tablet) → Library: the Quran, the 99 Names of Allah and
  Duas & adhkar, each with Arabic, English and Uzbek.
    quran/names.json - 99 Names: Arabic, transliteration and English meanings from the AlAdhan API
                       (api.aladhan.com/v1/asmaAlHusna), spelling typos corrected; Uzbek meanings
                       prepared for AssignmentPro.
    quran/duas.json  - Arabic, transliteration and English from Hisnul Muslim (hisnmuslim.com);
                       Quranic duas use the same verified Quran files as the reader (with the Uzbek
                       translation of Muhammad Sodiq Muhammad Yusuf). Uzbek for the other duas was
                       prepared for AssignmentPro. Every Arabic/English line was checked word-for-word
                       against its source when the file was built.

LEARN QURAN
  A separate section for teachers and students (sidebar: "Learn Quran"). Quran assignments,
  submissions and reading/memorization progress are stored apart from regular assignments and grades.
  Text files: quran/index.json + quran/s001.json ... s114.json (114 surahs, 6,236 ayahs), built from
  verified sources, never typed by hand or generated:
    Arabic   - Tanzil Uthmani text via AlQuran.cloud (edition quran-uthmani)
    English  - Saheeh International via AlQuran.cloud (en.sahih)
    Uzbek    - Muhammad Sodiq Muhammad Yusuf (Latin) via Quran.com (translation 55)
    Surah names / Makki-Madani - Quran.com chapters API (cross-checked with AlQuran.cloud)
  The Basmalah is shown as a header (it is ayah 1 only in Al-Fatihah; At-Tawbah has none).
  The quran/ folder must be deployed next to index.html (the Dockerfile copies it; server.mjs serves it).
