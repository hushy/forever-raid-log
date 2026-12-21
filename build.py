from pathlib import Path
import json
src=Path(__file__).parent/'src'
page=(src/'planner.html').read_text()
for tag,file in [('/*BASE*/','base.css'),('<!--SKY-->','sky.svg'),('/*DATA*/','data.json'),('/*APP*/','planner.js'),('/*LOOT*/','loot.js'),('/*CATALOG*/','catalog.json'),('/*COMPARE_CSS*/','loot.css'),('/*SHEETCSS*/','armory.css'),('/*TIER*/','tier.js'),('/*ITEMINDEX*/','database.js'),('/*EQUIPMENT*/','equipment.json'),('/*SHEET*/','armory.js'),('/*PRIORITIES*/','priority.js'),('/*DUNGEONS*/','dungeons.js'),('/*DUNGEONCSS*/','dungeons.css')]:
 page=page.replace(tag,(src/file).read_text().strip())
(src.parent/'dist/index.html').write_text(page)

