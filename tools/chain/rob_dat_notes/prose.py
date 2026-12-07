#!/usr/bin/env python3
"""prose.py FILE [--no-tail] : print a lesson's visible text with light structure (headings, callout labels, table rows), scripts removed."""
import re, sys, html
src = open(sys.argv[1], encoding='utf-8').read()
src = re.sub(r'<script\b.*?</script>', '', src, flags=re.S)
src = re.sub(r'<style\b.*?</style>', '', src, flags=re.S)
src = re.sub(r'<!--.*?-->', '', src, flags=re.S)
src = re.sub(r'<pre\b.*?</pre>', '[code listing]', src, flags=re.S)
src = re.sub(r'<canvas\b.*?</canvas>', '[canvas]', src, flags=re.S)
src = re.sub(r'<h([1-3])[^>]*>', lambda m: '\n\n' + '#' * int(m.group(1)) + ' ', src)
src = re.sub(r'</h[1-3]>', '\n', src)
src = re.sub(r'<(p|div|li|tr|section|details|summary|ul|ol|table|footer|header)\b[^>]*>', '\n', src)
src = re.sub(r'</(td|th)>', ' | ', src)
src = re.sub(r'<br\s*/?>', '\n', src)
src = re.sub(r'<[^>]+>', '', src)
src = html.unescape(src)
src = re.sub(r'[ \t]+', ' ', src)
src = re.sub(r'\n\s*\n\s*\n+', '\n\n', src)
print(src.strip())
