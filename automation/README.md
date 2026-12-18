# Real Estate Monitor — Automation Pipeline

هذا المجلد يحتوي على سكربت الأتمتة (`fetch_events.py`) المصمم لقراءة مصادر RSS والأخبار العقارية في الإمارات والسعودية، تنظيف النصوص، تصنيف نوع الحدث، حساب `impactScore` (من 0 إلى 100)، وتوليد ملف متوافق مع `src/data/events.json` دون التأثير على سرعة الواجهة الأمامية.

## 1. التشغيل المحلي (اختبار Dry-Run)
```bash
python automation/fetch_events.py
```

## 2. التشغيل التلقائي عبر GitHub Actions
يوجد ملف جاهز في `.github/workflows/update-events.yml` يعمل كل 6 ساعات (أو يدوياً عبر `workflow_dispatch`) لتحديث `src/data/events.json` ورفع التغييرات تلقائياً، مما يحفّز إعادة البناء التلقائي (Auto-Deploy) على Hostinger.

## 3. التشغيل عبر Cron على VPS
```cron
0 */6 * * * /usr/bin/python3 /path/to/real-estate-monitor/automation/fetch_events.py >> /var/log/rem-monitor.log 2>&1
```
