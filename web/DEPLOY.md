# מדריך: העלאה ל-Vercel והתראות יומיות (Supabase)

**בקצרה:** Vercel מארח את האתר (https וקישור קבוע), Supabase שומר את ההרשמות להתראות ושולח אותן בשעה שבחרת.

> ההתראות עובדות רק מכתובת https. לכן קודם מעלים ל-Vercel.

## חלק א - העלאה ל-Vercel
1. היכנס ל-https://vercel.com והתחבר עם GitHub.
2. ״Add New״ ← ״Project״ ← בחר את המאגר `perko-team/maxxing`.
3. ב-״Root Directory״ בחר `web`.
4. ב-״Production Branch״ (אם נשאל) השתמש בענף `claude/keen-cannon-kvsiqw`.
5. פתח ״Environment Variables״ והוסף:
   - `NVIDIA_API_KEY` = המפתח שלך
   - `NVIDIA_MODEL` = `nvidia/nemotron-3.5-super-vl-120b-a12b`
6. ״Deploy״. בסוף תקבל כתובת כמו `https://משהו.vercel.app`. פתח אותה בטלפון.
7. אם הפריסה נכשלת בגלל `maxDuration`, זו מגבלת התוכנית החינמית. הורד את המספר בקובץ `web/app/api/analyze/route.ts` ל-60.

עד כאן האפליקציה עובדת מכל מקום. אפשר גם ״הוסף למסך הבית״ בטלפון.

## חלק ב - התראות יומיות
### 1. פרויקט Supabase
1. ב-https://supabase.com צור פרויקט חדש (למשל `glow-lab`).
2. ב-״SQL Editor״ הדבק והרץ את התוכן של `supabase/migrations/001_push_subscriptions.sql`.

### 2. מפתחות התראות (VAPID)
1. במחשב, בתיקיית `web`: `node scripts/gen-vapid.mjs`
2. יודפסו שני מפתחות. הציבורי (`NEXT_PUBLIC_VAPID_PUBLIC_KEY`) בטוח לחשיפה. הפרטי (`VAPID_PRIVATE_KEY`) סודי, אל תשתף ואל תעלה לגיטהאב.

### 3. משתני סביבה ב-Vercel
הוסף ב-Vercel (Settings ← Environment Variables) והעלה מחדש (Redeploy):
- `NEXT_PUBLIC_VAPID_PUBLIC_KEY` = המפתח הציבורי
- `SUPABASE_URL` = כתובת הפרויקט (Project Settings ← API)
- `SUPABASE_SERVICE_ROLE_KEY` = מפתח ה-service_role (אותו מקום). הוא סודי: רק בצד השרת, לעולם לא ב-`NEXT_PUBLIC`.

### 4. פונקציית השליחה
במחשב, בתיקיית המאגר (לא `web`):
```
npx supabase login
npx supabase functions deploy send-reminders --no-verify-jwt --project-ref <PROJECT_REF>
npx supabase secrets set --project-ref <PROJECT_REF> VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=... VAPID_SUBJECT=https://משהו.vercel.app CRON_SECRET=<מחרוזת-אקראית-ארוכה>
```
- `<PROJECT_REF>` הוא החלק שלפני `.supabase.co` בכתובת הפרויקט.
- `VAPID_SUBJECT` הוא כתובת האתר שלך (לא אימייל אישי).
- `CRON_SECRET` חייבת להיות זהה לערך בשלב הבא.

### 5. תזמון כל 15 דקות
1. פתח את `supabase/schedule.sql.example`, החלף את `<PROJECT_REF>` ו-`<CRON_SECRET>`, והרץ ב-SQL Editor. אל תשמור את הערכים האמיתיים בגיט.

### 6. בדיקה
1. באתר (https) פתח ״Profile״, בחר שעה בעוד כמה דקות ולחץ ״Turn on״. אשר הרשאת התראות.
2. הרץ ידנית את הפונקציה כדי לא לחכות:
```
curl -X POST https://<PROJECT_REF>.supabase.co/functions/v1/send-reminders -H "Authorization: Bearer <CRON_SECRET>"
```
3. התשובה היא JSON, למשל `{"checked":1,"due":1,"sent":1,...}`. אחרי שנשלחה התראה היום, השעה הבאה תהיה מחר.

## הערות
- **אייפון:** התראות עובדות מ-iOS 16.4, ורק אחרי ״הוסף למסך הבית״ ופתיחה מהאייקון.
- **פרטיות:** נשמרים רק כתובת הדחיפה ומפתחותיה, השעה, אזור הזמן ושם התוכנית. לא תמונות, לא תשובות ולא ציונים.
- **ביטול:** ״Turn off״ בפרופיל מוחק את ההרשמה מהמסד.
