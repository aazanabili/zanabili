#!/usr/bin/env python3
"""
=======================================================
  🚀 SEO + Performance + Accessibility Analyzer v2.0
  =======================================================
  يحلل الموقع محلياً باستخدام Lighthouse
  ويخرج تقرير كامل + توصيات AI
=======================================================
"""

import json
import subprocess
import sys
import os
import time
from datetime import datetime

# ===== إعدادات Chrome =====
CHROME_PATH = "/home/lenovo/.cache/ms-playwright/chromium-1223/chrome-linux64/chrome"
REPORT_DIR = os.path.expanduser("~/lighthouse-reports")

def ensure_report_dir():
    """إنشاء مجلد التقارير"""
    os.makedirs(REPORT_DIR, exist_ok=True)

def analyze_with_lighthouse(url, strategy="mobile"):
    """تحليل موقع باستخدام Lighthouse CLI"""
    
    ensure_report_dir()
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename_safe = url.replace("https://", "").replace("http://", "").replace("/", "_")
    output_path = os.path.join(REPORT_DIR, f"{filename_safe}_{timestamp}")
    
    # إعدادات الـ Lighthouse
    preset = "desktop" if strategy == "desktop" else "perf"
    
    # بناء أمر Lighthouse
    npx_cmd = "npx.cmd" if os.name == "nt" else "npx"
    cmd = [
        npx_cmd, "lighthouse", url,
        "--output=json",
        "--output=html",
        "--output-path=" + output_path,
        "--chrome-flags=--headless --no-sandbox --disable-gpu",
        "--preset=" + preset,
        "--quiet"
    ]
    
    env = os.environ.copy()
    if os.path.exists(CHROME_PATH):
        env["CHROME_PATH"] = CHROME_PATH
    env["NODE_OPTIONS"] = "--no-warnings"
    
    print(f"🔍 تحليل: {url} ({strategy})...")
    
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=120, env=env)
        
        json_path = output_path + ".report.json"
        html_path = output_path + ".report.html"
        
        if not os.path.exists(json_path):
            for f in os.listdir(REPORT_DIR):
                if filename_safe in f and f.endswith(".report.json"):
                    json_path = os.path.join(REPORT_DIR, f)
                    html_path = json_path.replace(".report.json", ".report.html")
                    break
        
        if os.path.exists(json_path):
            with open(json_path) as f:
                data = json.load(f)
            return data, json_path, html_path
        else:
            print(f"⚠️  لم يتم العثور على ملف التقرير: {result.stdout[-500:]}")
            return None, None, None
            
    except subprocess.TimeoutExpired:
        print("❌ المهلة انتهت (120 ثانية)")
        return None, None, None
    except Exception as e:
        print(f"❌ خطأ: {e}")
        return None, None, None

def extract_info(data):
    """استخراج كل المعلومات من تقرير Lighthouse"""
    
    if not data:
        return None
    
    result = {
        "url": data.get("finalDisplayedUrl", data.get("requestedUrl", "")),
        "timestamp": data.get("fetchTime", ""),
        "lighthouse_version": data.get("lighthouseVersion", ""),
        "scores": {},
        "metrics": {},
        "issues": {},
        "opportunities": [],
        "diagnostics": []
    }
    
    # الدرجات
    for cat_id, cat in data.get("categories", {}).items():
        score = cat.get("score", 0)
        result["scores"][cat_id] = {
            "title": cat.get("title", cat_id),
            "score": round(score * 100) if score else 0,
            "description": cat.get("description", "")
        }
    
    # المشاكل حسب الفئة
    audits = data.get("audits", {})
    for cat_id, cat in data.get("categories", {}).items():
        failed = []
        for ref in cat.get("auditRefs", []):
            aid = ref["id"]
            audit = audits.get(aid, {})
            score = audit.get("score")
            if score is not None and score < 1:
                failed.append({
                    "id": aid,
                    "title": audit.get("title", aid),
                    "description": audit.get("description", ""),
                    "score": score,
                    "group": ref.get("group", ""),
"numericValue": audit.get("numericValue"),
                    "numericUnit": audit.get("numericUnit", ""),
                    "wastedMs": audit.get("details", {}).get("overallSavingsMs", 0) if audit.get("details") else 0
                })
        result["issues"][cat_id] = {
            "count": len(failed),
            "items": failed
        }
    
    # الفرص (Opportunities)
    for audit_id, audit in audits.items():
        if "details" in audit and audit.get("details", {}).get("type") == "opportunity":
            savings = audit.get("details", {}).get("overallSavingsMs", 0)
            if savings > 0:
                result["opportunities"].append({
                    "id": audit_id,
                    "title": audit.get("title", audit_id),
                    "description": audit.get("description", ""),
                    "savings_ms": savings,
                    "score": audit.get("score")
                })
    
    result["opportunities"].sort(key=lambda x: x["savings_ms"], reverse=True)
    
    # مقاييس الأداء الرئيسية
    metric_ids = [
        "first-contentful-paint",
        "largest-contentful-paint",
        "total-blocking-time",
        "cumulative-layout-shift",
        "speed-index",
        "interaction-to-next-paint",
        "first-meaningful-paint",
        "time-to-first-byte"
    ]
    
    for mid in metric_ids:
        if mid in audits:
            audit = audits[mid]
            result["metrics"][mid] = {
                "title": audit.get("title", mid),
                "displayValue": audit.get("displayValue", ""),
                "numericValue": audit.get("numericValue"),
                "numericUnit": audit.get("numericUnit", ""),
                "score": audit.get("score", 0)
            }
    
    return result

def print_report(info):
    """طباعة تقرير منسق"""
    
    if not info:
        return
    
    url = info["url"]
    print("\n" + "=" * 65)
    print(f"📊  تقرير تحليل: {url}")
    print("=" * 65)
    print(f"🕐  {info['timestamp']}")
    print(f"🔧  Lighthouse v{info['lighthouse_version']}")
    print()
    
    # الدرجات
    print("🏆  الدرجات:")
    print("-" * 60)
    
    color_map = {"performance": "⚡️", "accessibility": "♿️", "seo": "🔍", "best-practices": "✅"}
    name_map = {"performance": "Performance", "accessibility": "Accessibility", 
                "seo": "SEO", "best-practices": "Best Practices",
                "agentic-browsing": "Agentic Browsing"}
    
    for cat_id, cat_data in sorted(info["scores"].items()):
        score = cat_data["score"]
        emoji = color_map.get(cat_id, "📌")
        name = name_map.get(cat_id, cat_data["title"])
        bar = "█" * (score // 5) + "░" * (20 - (score // 5))
        
        if score >= 90:
            tag = "🟢 ممتاز"
        elif score >= 50:
            tag = "🟡 يحتاج تحسين"
        else:
            tag = "🔴 ضعيف"
        
        print(f"  {emoji} {name:20s}  {score:3d}/100  {bar}  {tag}")
    
    print()
    
    # المقاييس الأساسية
    print("📏  مقاييس الأداء الأساسية:")
    print("-" * 60)
    
    metric_map = {"first-contentful-paint": "FCP", "largest-contentful-paint": "LCP",
                  "total-blocking-time": "TBT", "cumulative-layout-shift": "CLS",
                  "speed-index": "Speed Index", "interaction-to-next-paint": "INP"}
    
    for mid, m_data in sorted(info["metrics"].items()):
        display = metric_map.get(mid, m_data["title"])
        value = m_data.get("displayValue", str(m_data.get("numericValue", "?")))
        
        icons = {"FCP": "🎨", "LCP": "📸", "TBT": "⏱️", "CLS": "📐", 
                 "Speed Index": "🏎️", "INP": "👆"}
        icon = icons.get(display, "📊")
        
        score = m_data.get("score", 0)
        if score and score >= 0.9:
            status = "✅"
        elif score and score >= 0.5:
            status = "⚠️"
        else:
            status = "❌"
        
        print(f"  {icon} {display:15s} {status} {value}")
    
    print()
    
    # الفرص (أهم شيء)
    if info["opportunities"]:
        print("💰  أهم فرص التحسين (تأثير مباشر على Performance):")
        print("-" * 60)
        for opp in info["opportunities"][:8]:
            savings = opp["savings_ms"]
            if savings >= 1000:
                time_str = f"{savings/1000:.1f} ثانية"
            else:
                time_str = f"{savings:.0f} ملليثانية"
            
            print(f"  ⏱️  [-{time_str}] {opp['title']}")
            print(f"     {opp['description'][:120]}...")
        print()
    
    # المشاكل
    total_issues = sum(cat["count"] for cat in info["issues"].values())
    if total_issues > 0:
        print(f"⚠️  إجمالي المشاكل: {total_issues}")
        print("-" * 60)
        
        emoji_issues = {"performance": "⚡️", "accessibility": "♿️", "seo": "🔍", "best-practices": "✅"}
        
        for cat_id, cat_data in sorted(info["issues"].items()):
            if cat_data["count"] == 0:
                continue
            
            emoji = emoji_issues.get(cat_id, "📌")
            print(f"\n  {emoji} {name_map.get(cat_id, cat_id)} — {cat_data['count']} مشكلة:")
            
            for issue in cat_data["items"][:8]:
                score = round(issue["score"] * 100) if issue["score"] else 0
                icon = "🔴" if score == 0 else "🟡"
                wasted = issue.get("wastedMs", 0)
                wasted_str = f" (-{wasted/1000:.1f}s)" if wasted > 1000 else ""
                print(f"    {icon} [{issue['id']}] {issue['title']}{wasted_str}")
    
    print("\n" + "=" * 65)
    print("✅  التقرير جاهز!")
    print("=" * 65)

def generate_ai_prompt(info, language="arabic"):
    """توليد أمر AI لتحسين الموقع"""
    
    if not info:
        return ""
    
    priority_issues = []
    
    for opp in info["opportunities"][:5]:
        priority_issues.append(f"🔴 Performance: {opp['title']} (وفر {opp['savings_ms']}ms)")
    
    if "seo" in info["issues"]:
        for issue in info["issues"]["seo"]["items"][:5]:
            priority_issues.append(f"🔍 SEO: {issue['title']}")
    
    if "accessibility" in info["issues"]:
        for issue in info["issues"]["accessibility"]["items"][:5]:
            priority_issues.append(f"♿️ Accessibility: {issue['title']}")
    
    if "best-practices" in info["issues"]:
        for issue in info["issues"]["best-practices"]["items"][:5]:
            priority_issues.append(f"✅ Best Practices: {issue['title']}")
    
    if "performance" in info["issues"]:
        for issue in info["issues"]["performance"]["items"][:5]:
            priority_issues.append(f"⚡️ Performance: {issue['title']}")
    
    scores = {k: v["score"] for k, v in info["scores"].items()}
    
    prompt = f"""أحتاج مساعدتك لتحسين موقع الويب: {info['url']}

النتائج الحالية:
- Performance: {scores.get('performance', 0)}/100
- Accessibility: {scores.get('accessibility', 0)}/100
- SEO: {scores.get('seo', 0)}/100
- Best Practices: {scores.get('best-practices', 0)}/100

المشاكل الرئيسية الواجب حلها (مرتبة حسب الأولوية):
{chr(10).join(f'{i+1}. {p}' for i, p in enumerate(priority_issues[:20]))}

المطلوب:
1. اقترح حلولاً محددة لكل مشكلة مع كود (HTML, CSS, JS، أو إعدادات سيرفر)
2. رتب الحلول حسب الأثر على تحسين الدرجة
3. أعط أولويات: ما يصلح أولاً يعطي أعلى نقاط بأقل جهد

أجب باللغة العربية.
"""
    return prompt

def save_results(info, json_path, html_path):
    """حفظ النتائج في ملفات متعددة"""
    
    ai_prompt = generate_ai_prompt(info)
    prompt_path = json_path.replace(".report.json", "_ai_prompt.txt")
    with open(prompt_path, "w", encoding="utf-8") as f:
        f.write(ai_prompt)
    
    summary = {
        "url": info["url"],
        "timestamp": info["timestamp"],
        "lighthouse_version": info["lighthouse_version"],
        "scores": {k: v["score"] for k, v in info["scores"].items()},
        "metrics": {k: {"value": v["numericValue"], "unit": v["numericUnit"]} 
                   for k, v in info["metrics"].items() if v["numericValue"]},
        "issues_summary": {k: v["count"] for k, v in info["issues"].items()},
        "top_opportunities": [
{"title": opp["title"], "savings_ms": opp["savings_ms"]}
            for opp in info["opportunities"][:10]
        ]
    }
    
    summary_path = json_path.replace(".report.json", "_summary.json")
    with open(summary_path, "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2, ensure_ascii=False)
    
    print(f"\n📁  ملفات التقرير:")
    print(f"  📊 JSON كامل:     {json_path}")
    print(f"  🌐 HTML تفاعلي:   {html_path}")
    print(f"  📝 ملخص:          {summary_path}")
    print(f"  🤖 أوامر AI:      {prompt_path}")
    
    return summary_path, prompt_path

def main():
    target_url = sys.argv[1] if len(sys.argv) > 1 else "https://example.com"
    
    print("=" * 65)
    print("🚀  محسن الـ SEO + Performance + Accessibility")
    print("=" * 65)
    
    # تحليل الموبايل
    data_mobile, json_mobile, html_mobile = analyze_with_lighthouse(target_url, "mobile")
    if data_mobile:
        info_mobile = extract_info(data_mobile)
        print_report(info_mobile)
        save_results(info_mobile, json_mobile, html_mobile)
    
    # تحليل الديسكتوب
    print("\n" + "─" * 65)
    print("💻  تحليل سطح المكتب (Desktop)...")
    print("─" * 65)
    
    data_desktop, json_desktop, html_desktop = analyze_with_lighthouse(target_url, "desktop")
    if data_desktop:
        info_desktop = extract_info(data_desktop)
        print_report(info_desktop)
        save_results(info_desktop, json_desktop, html_desktop)
    
    # أمر الـ AI النهائي
    print("\n" + "=" * 65)
    print("🤖  أمر الذكاء الاصطناعي للتحسين:")
    print("=" * 65)
    
    if data_mobile:
        ai_prompt = generate_ai_prompt(info_mobile)
        print(ai_prompt[:2000] + "..." if len(ai_prompt) > 2000 else ai_prompt)
    
    print("\n💡  نصيحة:")
    print("  أرسل الـ prompt للذكاء الاصطناعي (مثلاً أنا!)")
    print("  وراح أحللك كل مشكلة وأعطيك كود تحسين جاهز")

if __name__ == "__main__":
    main()
