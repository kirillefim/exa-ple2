import re
html = open(r'c:\project\_ref.html', 'r', encoding='utf-8', errors='ignore').read()
imgs = sorted(set(re.findall(r'https://static\.tildacdn\.com/[^"\']+\.(?:jpg|jpeg|png|webp|svg)', html)))
for u in imgs:
    print(u)
print('---BTN---')
for m in re.findall(r'background-color:(#[0-9a-fA-F]{3,8})', html):
    pass
colors = sorted(set(re.findall(r'background-color:(#[0-9a-fA-F]{3,8})', html)))
print('\n'.join(colors[:30]))
