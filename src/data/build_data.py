# -*- coding: utf-8 -*-
"""把 idioms_*.txt 合并为应用读取的 idioms.json，自动去重并校验字段。
同时合并 idioms_focus.txt 的侧重点(focus)标注。"""
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
PARTS = ['idioms_a.txt', 'idioms_b.txt', 'idioms_c.txt', 'idioms_d.txt', 'idioms_e.txt']
FIELDS = ['word', 'pinyin', 'meaning', 'example', 'source', 'synonyms', 'antonyms', 'tags']

# 读取侧重点标注：{成语: focus}
focus_map = {}
focus_path = os.path.join(HERE, 'idioms_focus.txt')
if os.path.exists(focus_path):
    with open(focus_path, 'r', encoding='utf-8') as f:
        for raw in f:
            line = raw.strip()
            if not line or '|' not in line:
                continue
            w, focus = line.split('|', 1)
            focus_map[w.strip()] = focus.strip()

seen = set()
result = []
errors = []

for part in PARTS:
    path = os.path.join(HERE, part)
    if not os.path.exists(path):
        continue
    with open(path, 'r', encoding='utf-8') as f:
        for lineno, raw in enumerate(f, 1):
            line = raw.strip()
            if not line or line.startswith('#'):
                continue
            cols = line.split('|')
            # 允许无出处时用 '-' 占位；不足 8 列补 '-'
            if len(cols) < 8:
                cols += ['-'] * (8 - len(cols))
            cols = cols[:8]
            word = cols[0].strip()
            # 校验：成语名应为 2-6 个汉字
            if not re.fullmatch(r'[\u4e00-\u9fff]{2,6}', word):
                errors.append(f'{part}:{lineno} 非法成语名: {word!r}')
                continue
            if word in seen:
                continue
            seen.add(word)
            item = {}
            for key, val in zip(FIELDS, cols):
                val = val.strip()
                if val in ('', '-', '—'):
                    val = ''
                item[key] = val
            # 列表字段转数组
            for key in ('synonyms', 'antonyms', 'tags'):
                item[key] = [x.strip() for x in re.split(r'[,，]', item[key]) if x.strip()]
            item['id'] = len(result) + 1
            # 若未标注褒贬，从标签推断一个默认情感，便于筛选
            sentiment = '中性'
            for t in item['tags']:
                if t in ('褒义', '贬义', '中性'):
                    sentiment = t
                    break
            item['sentiment'] = sentiment
            # 侧重点（备考辨析要点）；缺失时留空，由界面兜底
            item['focus'] = focus_map.get(word, '')
            result.append(item)

with open(os.path.join(HERE, 'idioms.json'), 'w', encoding='utf-8') as f:
    json.dump(result, f, ensure_ascii=False, indent=1)

print(f'共生成 {len(result)} 条成语')
from collections import Counter
cat = Counter()
senti = Counter()
focus_missing = []
for it in result:
    senti[it['sentiment']] += 1
    if not it['focus']:
        focus_missing.append(it['word'])
    for t in it['tags']:
        if t not in ('褒义', '贬义', '中性'):
            cat[t] += 1
print('分类分布:', dict(cat))
print('感情色彩分布:', dict(senti))
print(f'侧重点覆盖: {len(result) - len(focus_missing)}/{len(result)}')
if focus_missing:
    print('缺少侧重点:', '、'.join(focus_missing))
if errors:
    print('校验警告:')
    for e in errors:
        print(' ', e)
else:
    print('校验通过，无异常行')
