from pathlib import Path
import json
root=Path('dist')
files={name:(root/name).read_text() for name in ['index.html','style.css','app.js','covers.json']}
(root/'server/index.js').write_text('const files='+json.dumps(files)+';\nconst types={html:"text/html;charset=utf-8",css:"text/css",js:"text/javascript",json:"application/json"};\n'+Path('scripts/worker.js').read_text())
