const http = require('http');
const https = require('https');

const PORT = process.env.PORT || 3000;

const proxyConfig = {
  git: { host: 'github.com', port: 443, protocol: 'https:' },
  npm: { host: 'registry.npmjs.org', port: 443, protocol: 'https:' },
  pip: { host: 'pypi.org', port: 443, protocol: 'https:' },
  pypi: { host: 'files.pythonhosted.org', port: 443, protocol: 'https:' },
  raw: { host: 'raw.githubusercontent.com', port: 443, protocol: 'https:' },
  ghcr: { host: 'ghcr.io', port: 443, protocol: 'https:' }
};

function getProxyTarget(p) {
  if (p.startsWith('/git/')) return { ...proxyConfig.git, path: p.replace('/git', '') };
  if (p.startsWith('/npm/')) return { ...proxyConfig.npm, path: p.replace('/npm', '') };
  if (p.startsWith('/pip/')) return { ...proxyConfig.pip, path: p.replace('/pip', '') };
  if (p.startsWith('/pypi/')) return { ...proxyConfig.pypi, path: p.replace('/pypi', '') };
  if (p.startsWith('/raw/')) return { ...proxyConfig.raw, path: p.replace('/raw', '') };
  if (p.startsWith('/ghcr/')) return { ...proxyConfig.ghcr, path: p.replace('/ghcr', '') };
  return null;
}

function getHtml() {
  return [
    '<!DOCTYPE html>',
    '<html lang="zh-CN">',
    '<head>',
    '  <meta charset="UTF-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0">',
    '  <title>Vercel Proxy</title>',
    '  <style>',
    '    *{box-sizing:border-box;margin:0;padding:0}',
    '    body{font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica Neue,Arial,sans-serif;line-height:1.6;color:#333;max-width:900px;margin:0 auto;padding:20px;background:#f5f5f5}',
    '    .container{background:#fff;border-radius:8px;padding:30px;box-shadow:0 2px 10px rgba(0,0,0,.1)}',
    '    h1{font-size:28px;margin-bottom:20px;color:#24292e}',
    '    .section{margin-bottom:30px}',
    '    .section h2{font-size:20px;margin-bottom:15px;color:#0366d6;border-bottom:2px solid #0366d6;padding-bottom:8px}',
    '    .config-item{background:#f6f8fa;border:1px solid #e1e4e8;border-radius:6px;padding:15px;margin-bottom:10px}',
    '    .config-item code{background:#fff;padding:8px 12px;border-radius:4px;display:block;margin-top:8px;font-family:SFMono-Regular,Consolas,Liberation Mono,Menlo,monospace;font-size:14px;word-break:break-all}',
    '    .input-group{margin-bottom:15px}',
    '    .input-group label{display:block;margin-bottom:8px;font-weight:500}',
    '    textarea,input[type=text]{width:100%;padding:12px;border:1px solid #e1e4e8;border-radius:6px;font-family:SFMono-Regular,Consolas,Liberation Mono,Menlo,monospace;font-size:14px}',
    '    textarea{resize:vertical;min-height:80px}',
    '    .button-group{margin-bottom:15px}',
    '    button{background:#0366d6;color:#fff;border:none;padding:10px 20px;border-radius:6px;cursor:pointer;font-size:16px;margin-right:10px}',
    '    button:hover{background:#0256c6}',
    '    button.secondary{background:#6a737d}',
    '    button.secondary:hover{background:#586069}',
    '    .result{margin-top:15px}',
    '    .footer{margin-top:30px;padding-top:20px;border-top:1px solid #e1e4e8;text-align:center;color:#6a737d;font-size:14px}',
    '    .tabs{display:flex;gap:10px;margin-bottom:20px;flex-wrap:wrap}',
    '    .tab{padding:8px 16px;border:2px solid #0366d6;background:#fff;color:#0366d6;border-radius:6px;cursor:pointer;font-weight:500}',
    '    .tab.active{background:#0366d6;color:#fff}',
    '    .tab:hover{background:#0366d6;color:#fff}',
    '    .tab-content{display:none}',
    '    .tab-content.active{display:block}',
    '  </style>',
    '</head>',
    '<body>',
    '  <div class="container">',
    '    <h1>Vercel Proxy</h1>',
    '    <div class="section">',
    '      <h2>代理配置</h2>',
    '      <div class="config-item"><strong>Git 代理</strong><code id="git-config"></code></div>',
    '      <div class="config-item"><strong>NPM 代理</strong><code id="npm-config"></code></div>',
    '      <div class="config-item"><strong>PIP 代理</strong><code id="pip-config"></code></div>',
    '      <div class="config-item"><strong>Raw GitHub</strong><code id="raw-config"></code></div>',
    '      <div class="config-item"><strong>GHCR 代理</strong><code id="ghcr-config"></code></div>',
    '    </div>',
    '    <div class="section">',
    '      <h2>命令转换工具</h2>',
    '      <div class="tabs">',
    '        <div class="tab active" onclick="showTab(\'git\')">Git</div>',
    '        <div class="tab" onclick="showTab(\'npm\')">NPM</div>',
    '        <div class="tab" onclick="showTab(\'pip\')">PIP</div>',
    '        <div class="tab" onclick="showTab(\'raw\')">Raw GitHub</div>',
    '        <div class="tab" onclick="showTab(\'ghcr\')">GHCR</div>',
    '      </div>',
    '      <div id="tab-git" class="tab-content active">',
    '        <div class="input-group"><label for="git-input">粘贴原始 Git 命令：</label><textarea id="git-input" placeholder="例如：git clone https://github.com/user/repo.git"></textarea></div>',
    '        <div class="button-group"><button onclick="convertGit()">转换</button><button class="secondary" onclick="copyResult(\'git-output\')">复制</button></div>',
    '        <div class="result"><label>加速版本命令：</label><code id="git-output"></code></div>',
    '      </div>',
    '      <div id="tab-npm" class="tab-content">',
    '        <div class="input-group"><label for="npm-input">粘贴 NPM 包名或 install 命令：</label><textarea id="npm-input" placeholder="例如：npm install package-name"></textarea></div>',
    '        <div class="button-group"><button onclick="convertNpm()">转换</button><button class="secondary" onclick="copyResult(\'npm-output\')">复制</button></div>',
    '        <div class="result"><label>加速版本命令：</label><code id="npm-output"></code></div>',
    '      </div>',
    '      <div id="tab-pip" class="tab-content">',
    '        <div class="input-group"><label for="pip-input">粘贴 pip install 命令：</label><textarea id="pip-input" placeholder="例如：pip install package-name"></textarea></div>',
    '        <div class="button-group"><button onclick="convertPip()">转换</button><button class="secondary" onclick="copyResult(\'pip-output\')">复制</button></div>',
    '        <div class="result"><label>加速版本命令：</label><code id="pip-output"></code></div>',
    '      </div>',
    '      <div id="tab-raw" class="tab-content">',
    '        <div class="input-group"><label for="raw-input">粘贴 Raw GitHub URL：</label><input type="text" id="raw-input" placeholder="例如：https://raw.githubusercontent.com/user/repo/branch/file.txt"></div>',
    '        <div class="button-group"><button onclick="convertRaw()">转换</button><button class="secondary" onclick="copyResult(\'raw-output\')">复制</button></div>',
    '        <div class="result"><label>加速版本 URL：</label><code id="raw-output"></code></div>',
    '      </div>',
    '      <div id="tab-ghcr" class="tab-content">',
    '        <div class="input-group"><label for="ghcr-input">粘贴 GHCR 镜像拉取命令：</label><input type="text" id="ghcr-input" placeholder="例如：docker pull ghcr.io/user/image:tag"></div>',
    '        <div class="button-group"><button onclick="convertGhcr()">转换</button><button class="secondary" onclick="copyResult(\'ghcr-output\')">复制</button></div>',
    '        <div class="result"><label>加速版本命令：</label><code id="ghcr-output"></code></div>',
    '      </div>',
    '    </div>',
    '    <div class="footer"><p>MIT License | <a href="https://github.com/violet27chen/vercel_proxy" target="_blank">GitHub</a></p></div>',
    '  </div>',
    '  <script>',
    '    function showTab(t){document.querySelectorAll(".tab-content").forEach(e=>e.classList.remove("active")),document.querySelectorAll(".tab").forEach(e=>e.classList.remove("active")),document.getElementById("tab-"+t).classList.add("active"),event.target.classList.add("active")}',
    '    function convertGit(){const t=document.getElementById("git-input").value.trim();let e=t;const n=location.host,o=location.protocol;t.includes("github.com")&&(e=t.replace(/https?:\\/\\/github.com\\//g,o+"//"+n+"/git/https://github.com/")),document.getElementById("git-output").textContent=e}',
    '    function convertNpm(){const t=document.getElementById("npm-input").value.trim(),e=location.host,n=location.protocol;let o;t.startsWith("npm install")?o=t.replace("npm install","npm install --registry "+n+"//"+e+"/npm/"):t.startsWith("npm i")?o=t.replace("npm i","npm i --registry "+n+"//"+e+"/npm/"):o="npm install "+t+" --registry "+n+"//"+e+"/npm/",document.getElementById("npm-output").textContent=o}',
    '    function convertPip(){const t=document.getElementById("pip-input").value.trim(),e=location.host,n=location.protocol;let o;t.startsWith("pip install")?o=t+" -i "+n+"//"+e+"/pip/simple":o="pip install "+t+" -i "+n+"//"+e+"/pip/simple",document.getElementById("pip-output").textContent=o}',
    '    function convertRaw(){const t=document.getElementById("raw-input").value.trim();let e=t;const n=location.host,o=location.protocol;t.includes("raw.githubusercontent.com")&&(e=t.replace(/https?:\\/\\/raw.githubusercontent.com\\//,o+"//"+n+"/raw/")),document.getElementById("raw-output").textContent=e}',
    '    function convertGhcr(){const t=document.getElementById("ghcr-input").value.trim();let e=t;const n=location.host;t.includes("ghcr.io")&&(e=t.replace(/ghcr.io\\//g,n+"/ghcr/")),document.getElementById("ghcr-output").textContent=e}',
    '    function copyResult(t){const e=document.getElementById(t);e.textContent&&navigator.clipboard.writeText(e.textContent).then(()=>{alert("已复制到剪贴板")})}',
    '    !function(){const t=location.host,e=location.protocol;document.getElementById("git-config").textContent="git config --global url.\\""+e+"//"+t+"/git/https://github.com/\\".insteadOf \\"https://github.com/\\"",document.getElementById("npm-config").textContent="npm config set registry "+e+"//"+t+"/npm/",document.getElementById("pip-config").textContent="pip config set global.index-url "+e+"//"+t+"/pip/simple",document.getElementById("raw-config").textContent=e+"//"+t+"/raw/<user>/<repo>/<branch>/<file>",document.getElementById("ghcr-config").textContent="docker pull "+t+"/ghcr/<user>/<image>:<tag>"}()',
    '  </script>',
    '</body>',
    '</html>'
  ].join('');
}

function handleRequest(req, res) {
  const p = req.url;

  if (p === '/' || p === '') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(getHtml());
    return;
  }

  const target = getProxyTarget(p);
  if (!target) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  const options = {
    hostname: target.host,
    port: target.port,
    path: target.path,
    method: req.method,
    headers: { ...req.headers, host: target.host }
  };

  delete options.headers['connection'];

  const proxyReq = (target.protocol === 'https:' ? https : http).request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res, { end: true });
  });

  proxyReq.on('error', (err) => {
    console.error('Proxy error:', err);
    res.writeHead(502, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Proxy Error: ' + err.message);
  });

  req.pipe(proxyReq, { end: true });
}

const server = http.createServer(handleRequest);

server.listen(PORT, () => {
  console.log('Server running on port ' + PORT);
});

module.exports = server;
