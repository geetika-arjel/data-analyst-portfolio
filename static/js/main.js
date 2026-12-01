// =======================================================
// 1. THEME TOGGLE (DARK & HIGH-CONTRAST PROJECTOR LIGHT)
// =======================================================
const themeBtn = document.getElementById('theme-toggle');
if (themeBtn) {
    themeBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const targetTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', targetTheme);
        localStorage.setItem('portfolio-theme', targetTheme);
    });
}
const savedTheme = localStorage.getItem('portfolio-theme');
if (savedTheme) {
    document.documentElement.setAttribute('data-theme', savedTheme);
}

// =======================================================
// 2. DUAL-GRADIENT ANALYTICS CANVAS (CYAN + INDIGO MESH)
// =======================================================
const canvas = document.getElementById('analytics-bg');
if (canvas) {
    const ctx = canvas.getContext('2d');
    let width, height;
    let tick = 0;
    let mouse = { x: -100, y: -100 };

    function resizeCanvas() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    const stockTrend = [0.85, 0.82, 0.77, 0.80, 0.71, 0.67, 0.69, 0.58, 0.52, 0.45, 0.42, 0.34, 0.27, 0.20, 0.14];
    const volumeBars = [20, 28, 24, 38, 32, 54, 48, 65, 72, 58, 85, 98, 110, 130, 145, 165];

    function drawChart() {
        ctx.clearRect(0, 0, width, height);

        const isLight = document.documentElement.getAttribute('data-theme') === 'light';

        const gridCol = isLight ? 'rgba(15, 23, 42, 0.07)' : 'rgba(255, 255, 255, 0.035)';
        const textCol = isLight ? 'rgba(71, 85, 105, 0.75)' : 'rgba(148, 163, 184, 0.4)';
        const barCol = isLight ? 'rgba(2, 132, 199, 0.12)' : 'rgba(6, 182, 212, 0.12)';

        // 1. Technical Grid Lines
        ctx.strokeStyle = gridCol;
        ctx.lineWidth = 1;
        const hSteps = 6;
        for (let i = 1; i <= hSteps; i++) {
            const y = (height / hSteps) * i;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();

            ctx.fillStyle = textCol;
            ctx.font = "11px 'JetBrains Mono', monospace";
            ctx.fillText(`+${((hSteps - i) * 23.5).toFixed(1)}%`, width - 65, y - 6);
        }

        for (let x = 0; x < width; x += 110) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }

        // 2. Volume Bars (Bottom Histogram)
        const barWidth = width / volumeBars.length;
        for (let i = 0; i < volumeBars.length; i++) {
            const barH = volumeBars[i] * 1.15;
            const bx = i * barWidth;
            const by = height - barH;
            ctx.fillStyle = barCol;
            ctx.fillRect(bx + 4, by, barWidth - 8, barH);
        }

        // 3. Ascending Stock Curve Points with Deflection
        const step = width / (stockTrend.length - 1);
        const pts = [];

        for (let i = 0; i < stockTrend.length; i++) {
            let px = i * step;
            let py = height * stockTrend[i] + Math.sin(tick + i * 0.45) * 14;

            const dist = Math.hypot(mouse.x - px, mouse.y - py);
            if (dist < 140) {
                const angle = Math.atan2(py - mouse.y, px - mouse.x);
                py += Math.sin(angle) * (140 - dist) * 0.25;
            }

            pts.push({ x: px, y: py });
        }

        // 4. DUAL-COLOR 2-SHADE GRADIENT FILL
        const areaGrad = ctx.createLinearGradient(0, 0, width, height);
        if (isLight) {
            areaGrad.addColorStop(0, 'rgba(2, 132, 199, 0.20)');
            areaGrad.addColorStop(0.5, 'rgba(79, 70, 229, 0.14)');
            areaGrad.addColorStop(1, 'transparent');
        } else {
            // Neon Cyan to Indigo Transition for Dark Mode
            areaGrad.addColorStop(0, 'rgba(0, 229, 255, 0.28)');
            areaGrad.addColorStop(0.45, 'rgba(99, 102, 241, 0.20)');
            areaGrad.addColorStop(1, 'transparent');
        }

        ctx.beginPath();
        ctx.moveTo(0, height);
        pts.forEach(pt => ctx.lineTo(pt.x, pt.y));
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fillStyle = areaGrad;
        ctx.fill();

        // 5. Dual-Color Trendline Stroke
        const lineGrad = ctx.createLinearGradient(0, 0, width, 0);
        if (isLight) {
            lineGrad.addColorStop(0, '#0284C7');
            lineGrad.addColorStop(1, '#4F46E5');
        } else {
            lineGrad.addColorStop(0, '#00E5FF');
            lineGrad.addColorStop(0.65, '#6366F1');
            lineGrad.addColorStop(1, '#A855F7');
        }

        ctx.beginPath();
        pts.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
        });
        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = isLight ? 3 : 2.75;
        ctx.shadowColor = isLight ? '#0284C7' : '#00E5FF';
        ctx.shadowBlur = isLight ? 3 : 14;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // 6. Glowing Data Nodes
        pts.forEach(pt => {
            ctx.fillStyle = isLight ? '#0284C7' : '#00E5FF';
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = isLight ? '#FFFFFF' : '#07090E';
            ctx.lineWidth = 1.5;
            ctx.stroke();
        });

        tick += 0.022;
        requestAnimationFrame(drawChart);
    }
    requestAnimationFrame(drawChart);
}

// =======================================================
// 3. PYTHON SANDBOX (CLIENT-SIDE WASM + FALLBACK)
// =======================================================
let pyodideInstance = null;
const wasmBadge = document.getElementById('wasm-badge');

async function loadWasm() {
    try {
        if (typeof loadPyodide !== 'undefined') {
            pyodideInstance = await loadPyodide();
            if (wasmBadge) {
                wasmBadge.innerText = "● Python Ready (WASM)";
                wasmBadge.style.color = "#10B981";
            }
        }
    } catch {
        if (wasmBadge) wasmBadge.innerText = "● Python Ready";
    }
}
loadWasm();

function evaluateLocalCode(code) {
    const clean = code.trim();
    
    const printMatch = clean.match(/^print\s*\((.*)\)$/);
    if (printMatch) {
        let content = printMatch[1].trim();
        if ((content.startsWith('"') && content.endsWith('"')) || (content.startsWith("'") && content.endsWith("'"))) {
            return content.slice(1, -1);
        }
        try { return String(eval(content)); } catch { return content; }
    }

    if (clean.includes('**')) {
        try {
            const jsMath = clean.replace(/(\d+)\*\*(\d+)/g, 'Math.pow($1, $2)');
            return String(eval(jsMath));
        } catch {}
    }

    if (clean.startsWith('[') && clean.endsWith(']') && clean.includes('for')) {
        const compMatch = clean.match(/\[(.*)\s+for\s+(\w+)\s+in\s+\[(.*)\]\]/);
        if (compMatch) {
            const expr = compMatch[1].trim();
            const varName = compMatch[2].trim();
            const items = compMatch[3].split(',').map(n => Number(n.trim()));
            const evaled = items.map(item => eval(expr.replace(new RegExp(varName, 'g'), item)));
            return `[${evaled.join(', ')}]`;
        }
    }

    if (clean.includes('sum(')) {
        const sumMatch = clean.match(/sum\(\[(.*)\]\)\s*\/\s*(\d+)/);
        if (sumMatch) {
            const nums = sumMatch[1].split(',').map(n => Number(n.trim()));
            const div = Number(sumMatch[2]);
            return String((nums.reduce((a, b) => a + b, 0) / div).toFixed(2));
        }
    }

    try { return String(eval(clean)); } catch { return `Executed: ${clean}`; }
}

async function runClientPython(code) {
    const screen = document.getElementById('terminal-screen');
    if (!screen) return;

    const cmdLine = document.createElement('p');
    cmdLine.className = 't-cmd';
    cmdLine.innerHTML = `<span class="t-prompt">&gt;&gt;&gt;</span> ${code}`;
    screen.appendChild(cmdLine);

    if (pyodideInstance) {
        try {
            pyodideInstance.runPython(`import sys\nimport io\nsys.stdout = io.StringIO()`);
            let evalResult = await pyodideInstance.runPythonAsync(code);
            let stdout = pyodideInstance.runPython("sys.stdout.getvalue()");
            let outText = stdout || (evalResult !== undefined ? String(evalResult) : "");

            const resLine = document.createElement('p');
            resLine.className = 't-res';
            resLine.innerText = outText.trim() !== "" ? outText.trim() : "[Execution completed with no return]";
            screen.appendChild(resLine);
        } catch (err) {
            const errLine = document.createElement('p');
            errLine.className = 't-err';
            errLine.innerText = String(err.message);
            screen.appendChild(errLine);
        }
    } else {
        const output = evaluateLocalCode(code);
        const resLine = document.createElement('p');
        resLine.className = 't-res';
        resLine.innerText = output;
        screen.appendChild(resLine);
    }
    screen.scrollTop = screen.scrollHeight;
}

function handleInputRun() {
    const input = document.getElementById('terminal-input');
    if (input && input.value.trim() !== '') {
        runClientPython(input.value.trim());
        input.value = '';
    }
}

document.getElementById('terminal-input')?.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
        e.preventDefault();
        handleInputRun();
    }
});

function runTerminalChip(cmd) {
    const screen = document.getElementById('terminal-screen');
    if (!screen) return;

    if (cmd === 'skills_matrix') {
        const resLine = document.createElement('p');
        resLine.className = 't-res';
        resLine.innerText = ">> Candidate Skills Matrix:\n• Data Analytics: Python (Pandas), SQL, Power BI, Advanced Excel, EDA, ETL\n• Systems & AI: MySQL, SQLite, AI/LLMs, Flask, Pyodide, Jinja2\n• Core Strengths: Business Analytics, Operations Data Reporting";
        screen.appendChild(resLine);
        screen.scrollTop = screen.scrollHeight;
    } else if (cmd === 'project_showcase') {
        window.location.href = '/projects';
    } else if (cmd === 'download_cv') {
        window.location.href = '/download-resume';
    }
}