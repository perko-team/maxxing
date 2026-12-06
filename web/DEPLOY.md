# מדריך מפורט: העלאה לאינטרנט והתראות יומיות

**בקצרה:** Vercel מארח את האתר (כתובת https קבועה), Supabase שומר את ההרשמות לתזכורות ושולח אותן בשעה שבחרת.

**כללים לכל המדריך:** ב-PowerShell מריצים פקודה אחת בכל פעם, Enter אחרי כל אחת. אל מדביקים את שורת ההנחיה (`PS C:\...>`).

---

## חלק א - העלאה ל-Vercel (בערך 10 דקות)

### שלב 1 - חשבון
1. פתח https://vercel.com
2. לחץ ״Sign Up״ ← ״Continue with GitHub״ ואשר.
3. בחר ״Hobby״ (החינמי) אם נשאלת.

### שלב 2 - ייבוא הפרויקט
1. לחץ ״Add New...״ ← ״Project״.
2. תחת ״Import Git Repository״ חפש `maxxing` ולחץ ״Import״.
3. אם המאגר לא מופיע: לחץ ״Adjust GitHub App Permissions״, תן גישה למאגר `maxxing` וחזור.

### שלב 3 - הגדרות לפני Deploy (חשוב)
1. **Root Directory:** לחץ ״Edit״ ובחר את התיקייה `web`.
2. **Framework Preset:** אמור להתזהות לבד כ-Next.js.
3. פתח ״Environment Variables״ והוסף, אחד אחד (Name ו-Value ואז ״Add״):
   - `NVIDIA_API_KEY` = המפתח שלך (מתחיל ב-`nvapi-`)
   - `NVIDIA_MODEL` = `nvidia/nemotron-3.5-super-vl-120b-a12b`
4. לחץ ״Deploy״ וחכה כדקה-שתיים.

### שלב 4 - להפעיל את הענף הנכון
האפליקציה נמצאת בענף `claude/keen-cannon-kvsiqw`, לא ב-`main`.
1. בפרויקט ב-Vercel: ״Settings״ ← ״Git״ (או ״Environments״ ← ״Production״) ← ״Production Branch״.
2. כתוב `claude/keen-cannon-kvsiqw` ושמור.
3. ״Deployments״ ← שלוש הנקודות ליד הפריסה האחרונה ← ״Redeploy״.
4. אם אתה מעדיף, אפשר לבקש ממני למזג את הענף ל-`main`, ואז אין צורך בשלב הזה.

### שלב 5 - בדיקה
1. ב-״Deployments״ לחץ ״Visit״ ופתח את הכתובת `https://משהו.vercel.app`.
2. פתח אותה גם בטלפון (לא צריך אותו Wi-Fi).
3. עשה סריקה אחת ובדוק שאין ״Demo numbers״.
4. אם נכשל בגלל זמן: ״Analysis failed: ... Abort״. היכנס ל-`web/app/api/analyze/route.ts`, שנה `maxDuration` ל-`60`, דחוף לגיט, והמודל המהיר יותר יעבוד. אם הפריסה עצמה נכשלת על `maxDuration`, זו מגבלת התוכנית החינמית והפתרון זהה.

### שלב 6 - התקנה כאפליקציה בטלפון
- **אנדרואיד (Chrome):** שלוש נקודות ← ״Install app״ / ״Add to Home screen״.
- **אייפון (Safari):** כפתור שיתוף ← ״Add to Home Screen״. חובה לפתוח משם בהמשך.

### חלופה בלי GitHub: העלאה מהמחשב
1. `cd $HOME\maxxing-git\web`
2. `npx vercel` ועונים לשאלות (התחברות, ״Link to existing project״ = No, שם הפרויקט, Root = `./`).
3. `npx vercel --prod` להעלאה סופית.
4. את משתני הסביבה מוסיפים בדשבורד ב-״Settings״ ← ״Environment Variables״ ואז מעלים שוב עם `npx vercel --prod`.

---

## חלק ב - התראות יומיות (בערך 20 דקות)

> צריך את חלק א קודם, כי התראות עובדות רק מכתובת https.

### שלב 1 - פרויקט Supabase
1. פתח https://supabase.com והתחבר.
2. ״New project״. שם: `glow-lab`. בחר סיסמה למסד (שמור אותה) ואזור קרוב (למשל Frankfurt). ״Create new project״ וחכה כמה דקות.
3. ב-״SQL Editor״ ← ״New query״.
4. פתח את הקובץ `supabase/migrations/001_push_subscriptions.sql` מהפרויקט (בפנקס רשימות), העתק את כולו, הדבק ולחץ ״Run״. אמורה להופיע ״Success״.

### שלב 2 - לאסוף שלושה ערכים מ-Supabase
ב-״Project Settings״ ← ״API״ (או ״Data API״ / ״API Keys״):
- **Project URL:** `https://xxxx.supabase.co`. החלק `xxxx` הוא ה-`PROJECT_REF`.
- **service_role key:** המפתח הסודי. אל תשתף אותו, אל תעלה לגיטהאב.

### שלב 3 - מפתחות התראות (VAPID)
1. `cd $HOME\maxxing-git\web`
2. `node scripts/gen-vapid.mjs`
3. יודפסו שורות כאלה. העתק אותן למקום פרטי:
```
NEXT_PUBLIC_VAPID_PUBLIC_KEY=B...
VAPID_PRIVATE_KEY=...
```
הציבורי בטוח לחשיפה. הפרטי סודי.

### שלב 4 - משתנים ב-Vercel
בפרויקט ב-Vercel: ״Settings״ ← ״Environment Variables״. הוסף:
- `NEXT_PUBLIC_VAPID_PUBLIC_KEY` = המפתח הציבורי
- `SUPABASE_URL` = ה-Project URL
- `SUPABASE_SERVICE_ROLE_KEY` = מפתח ה-service_role

אחר כך ״Deployments״ ← ״Redeploy״, כדי שהמשתנים ייכנסו.

### שלב 5 - פונקציית השליחה (פעם אחת)
1. צור מחרוזת אקראית ארוכה כ-`CRON_SECRET`. ב-PowerShell:
```
[guid]::NewGuid().ToString("N") + [guid]::NewGuid().ToString("N")
```
העתק את התוצאה.
2. התחבר ל-Supabase מהמחשב:
```
cd $HOME\maxxing-git
npx supabase login
```
(כל פקודה בנפרד. ייפתח דפדפן לאישור.)
3. העלה את הפונקציה (החלף `PROJECT_REF`):
```
npx supabase functions deploy send-reminders --no-verify-jwt --project-ref PROJECT_REF
```
4. הגדר את הסודות (שורה אחת, החלף את הערכים):
```
npx supabase secrets set --project-ref PROJECT_REF VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=... VAPID_SUBJECT=https://משהו.vercel.app CRON_SECRET=המחרוזת
```
- `VAPID_SUBJECT` הוא כתובת האתר שלך ב-Vercel. אל תשים אימייל אישי.

### שלב 6 - תזמון כל 15 דקות
1. פתח את `supabase/schedule.sql.example` בפנקס רשימות.
2. החלף `<PROJECT_REF>` (פעם אחת) ו-`<CRON_SECRET>` (פעם אחת) בערכים האמיתיים. אותו CRON_SECRET כמו בשלב 5.
3. הדבק ב-SQL Editor של Supabase ולחץ ״Run״. אל תשמור את הערכים האמיתיים בקובץ שיעלה לגיט.

### שלב 7 - בדיקה
1. באתר (`https://...vercel.app`) היכנס ל-״Profile״.
2. בחר שעה בעוד 3-4 דקות ולחץ ״Turn on״ ואשר הרשאה.
3. כדי לא לחכות לתזמון, הרץ ידנית (שורה אחת, החלף ערכים):
```
curl.exe -X POST https://PROJECT_REF.supabase.co/functions/v1/send-reminders -H "Authorization: Bearer CRON_SECRET"
```
4. תשובה כמו `{"checked":1,"due":1,"sent":1,"removed":0,"failed":0}` אומרת שנשלחה התראה. אם `due` הוא 0, השעה עוד לא הגיעה או שכבר נשלחה היום.

### אם משהו לא עובד
- **״Reminders are not set up on this server yet״:** המשתנה `NEXT_PUBLIC_VAPID_PUBLIC_KEY` לא נכנס. הגדר ב-Vercel ועשה Redeploy.
- **״Could not save the reminder״:** `SUPABASE_URL` או `SUPABASE_SERVICE_ROLE_KEY` שגויים, או שה-SQL לא רץ.
- **401 מהפונקציה:** `CRON_SECRET` לא זהה בין ה-curl לבין הסוד ב-Supabase.
- **אייפון בלי ״Turn on״:** צריך להוסיף למסך הבית ולפתוח משם. דרוש iOS 16.4 ומעלה.
- **התראה לא הגיעה:** בדוק שההתראות מותרות לאתר בהגדרות הטלפון, ושהשעה באזור הזמן שלך.

### פרטיות
נשמרים רק: כתובת הדחיפה ומפתחותיה, השעה, אזור הזמן ושם התוכנית. לא תמונות, לא תשובות ולא ציונים. ״Turn off״ בפרופיל מוחק את ההרשמה.
