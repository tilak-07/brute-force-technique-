// Combined controller - Short & Optimized
document.addEventListener('DOMContentLoaded', () => {
    const $ = id => document.getElementById(id);
    
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn, .tab-content').forEach(el => el.classList.remove('active'));
            btn.classList.add('active');
            $(btn.getAttribute('data-tab')).classList.add('active');
        });
    });

    // Substring visualizer
    const textIn = $('string-text'), patIn = $('string-pattern');
    const btnStart = $('btn-start-string'), btnStep = $('btn-step-string'), btnPause = $('btn-pause-string');
    const textGrid = $('text-grid'), patGrid = $('pattern-grid'), patWrapper = $('pattern-grid-wrapper');
    const arrow = $('arrow-pointer'), strStatus = $('string-status');
    
    let text = '', pattern = '', generator = null, intervalId = null;

    const align = (i, j) => {
        arrow.style.transform = `translateX(${(i + j) * 46}px)`;
        patWrapper.style.transform = `translateX(${i * 46}px)`;
    };

    const resetStr = () => {
        clearInterval(intervalId);
        btnPause.disabled = true; btnStart.disabled = btnStep.disabled = false;
        strStatus.textContent = 'Idle'; strStatus.className = 'simulation-state';
        text = textIn.value; pattern = patIn.value;
        $('text-len').textContent = text.length; $('pattern-len').textContent = pattern.length;
        $('stat-comparisons').textContent = $('stat-outer-index').textContent = $('stat-inner-index').textContent = $('stat-matches').textContent = '0';
        
        textGrid.innerHTML = [...text].map((c, i) => `<div class="char-cell unvisited" id="t-cell-${i}">${c}</div>`).join('');
        patGrid.innerHTML = [...pattern].map((c, j) => `<div class="char-cell unvisited" id="p-cell-${j}">${c}</div>`).join('');
        align(0, 0);
        generator = bruteForceGen(text, pattern);
    };

    function* bruteForceGen(t, p) {
        let cmp = 0, n = t.length, m = p.length;
        if (n === 0 || m === 0) return;
        if (m > n) { strStatus.textContent = 'Failed'; strStatus.className = 'simulation-state failed'; return; }
        for (let i = 0; i <= n - m; i++) {
            $('stat-outer-index').textContent = i;
            yield { type: 'align', i, j: 0, state: `Aligning shift ${i}` };
            let j = 0;
            while (j < m) {
                cmp++;
                $('stat-comparisons').textContent = cmp;
                $('stat-inner-index').textContent = j;
                $('stat-matches').textContent = j;
                const txtIdx = i + j;
                yield { type: 'check', i, j, txtIdx, state: `Comparing '${t[txtIdx]}' and '${p[j]}'` };
                if (t[txtIdx] !== p[j]) {
                    yield { type: 'mismatch', i, j, txtIdx, state: `Mismatch!` };
                    break;
                }
                yield { type: 'match', i, j, txtIdx, state: `Match!` };
                j++;
            }
            if (j === m) {
                $('stat-matches').textContent = m;
                yield { type: 'success', i, state: `Match found at index ${i}` };
                return;
            }
            yield { type: 'cleanup', i, j };
        }
        yield { type: 'failed', state: 'Not found' };
    }

    const stepStr = () => {
        const res = generator.next();
        if (res.done) { clearInterval(intervalId); btnStart.disabled = btnStep.disabled = true; btnPause.disabled = true; return; }
        const step = res.value;
        strStatus.textContent = step.state;
        if (step.type === 'align') {
            align(step.i, step.j);
            document.querySelectorAll('.char-cell').forEach(c => { if (!c.classList.contains('match')) c.className = 'char-cell unvisited'; });
        } else if (step.type === 'check') {
            align(step.i, step.j);
            const tc = $(`t-cell-${step.txtIdx}`), pc = $(`p-cell-${step.j}`);
            if (tc) tc.className = 'char-cell checking';
            if (pc) pc.className = 'char-cell checking';
        } else if (step.type === 'match') {
            $(`t-cell-${step.txtIdx}`).className = $(`p-cell-${step.j}`).className = 'char-cell match';
        } else if (step.type === 'mismatch') {
            $(`t-cell-${step.txtIdx}`).className = $(`p-cell-${step.j}`).className = 'char-cell mismatch';
        } else if (step.type === 'cleanup') {
            for (let k = 0; k <= step.j; k++) {
                const pc = $(`p-cell-${k}`), tc = $(`t-cell-${step.i + k}`);
                if (pc) pc.className = 'char-cell unvisited';
                if (tc) tc.className = 'char-cell unvisited';
            }
        } else if (step.type === 'success') {
            for (let k = 0; k < pattern.length; k++) {
                $(`p-cell-${k}`).className = $(`t-cell-${step.i + k}`).className = 'char-cell match';
            }
            strStatus.className = 'simulation-state success';
            clearInterval(intervalId); btnStart.disabled = btnStep.disabled = true;
        } else if (step.type === 'failed') {
            strStatus.className = 'simulation-state failed';
            clearInterval(intervalId);
        }
    };

    btnStart.addEventListener('click', () => {
        btnStart.disabled = true; btnPause.disabled = false;
        strStatus.className = 'simulation-state running';
        intervalId = setInterval(stepStr, 200);
    });
    btnStep.addEventListener('click', () => { clearInterval(intervalId); btnPause.disabled = true; btnStart.disabled = false; stepStr(); });
    btnPause.addEventListener('click', () => { clearInterval(intervalId); btnPause.disabled = true; btnStart.disabled = false; strStatus.textContent = 'Paused'; });
    $('btn-reset-string').addEventListener('click', resetStr);
    textIn.addEventListener('input', resetStr); patIn.addEventListener('input', resetStr);
    
    resetStr();

    // Password Cracker with Inline Blob Worker
    const pwdIn = $('crack-password'), hacker = $('hacker-guess'), cStatus = $('crack-status');
    const startCrack = $('btn-start-crack'), cancelCrack = $('btn-cancel-crack'), output = $('terminal-output');
    let worker = null, startT = 0, target = '';

    const getCombinations = len => {
        let sum = 0;
        for (let k = 1; k <= len; k++) sum += Math.pow(36, k);
        return sum;
    };

    pwdIn.addEventListener('input', () => {
        let val = pwdIn.value.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 6);
        pwdIn.value = val;
        $('calc-length').textContent = val.length;
        const combos = getCombinations(val.length);
        $('calc-combinations').textContent = val.length ? combos.toLocaleString() : '0';
        startCrack.disabled = !val.length;
        $('complexity-warning').className = 'complexity-alert' + (val.length > 4 ? ' warning' : '');
        $('complexity-warning').textContent = val.length > 4 ? 'Longer password will take time. Run at your own risk!' : 'Enter password (under 5 characters is instant).';
    });

    const addLog = (text, cls = '') => {
        const line = document.createElement('div');
        line.className = `terminal-line ${cls}`;
        line.textContent = `> ${text}`;
        output.appendChild(line);
        output.scrollTop = output.scrollHeight;
        if (output.children.length > 30) output.removeChild(output.firstElementChild);
    };

    const stopCrack = (outcome) => {
        if (worker) { worker.terminate(); worker = null; }
        startCrack.disabled = pwdIn.disabled = false; cancelCrack.disabled = true;
        cStatus.textContent = outcome;
        cStatus.className = 'simulation-state ' + (outcome === 'Solved' ? 'success' : 'failed');
    };

    const startCrackJob = () => {
        target = pwdIn.value; if (!target) return;
        $('stat-crack-attempts').textContent = '0'; $('stat-crack-time').textContent = '0.000s'; $('stat-crack-speed').textContent = '0'; $('stat-crack-progress').textContent = '0%';
        hacker.textContent = Array(target.length).fill('_').join(' '); hacker.classList.remove('solved');
        output.innerHTML = '';
        addLog('Spawning worker thread...'); addLog(`Commencing attack on target: "${target}"`);
        cStatus.textContent = 'Cracking...'; cStatus.className = 'simulation-state running';
        startCrack.disabled = pwdIn.disabled = true; cancelCrack.disabled = false;
        
        startT = performance.now();
        const totalCombos = getCombinations(target.length);

        // Inline worker code string
        const wCode = `
            self.onmessage = e => {
                const pwd = e.data.pwd, len = pwd.length, charset = "abcdefghijklmnopqrstuvwxyz0123456789", size = 36;
                let attempts = 0, start = performance.now();
                for (let l = 1; l <= len; l++) {
                    const idx = Array(l).fill(0);
                    let done = false;
                    while (!done) {
                        attempts++;
                        let guess = "";
                        for (let i = 0; i < l; i++) guess += charset[idx[i]];
                        if (guess === pwd) {
                            self.postMessage({ type: 'success', guess, attempts, duration: performance.now() - start });
                            return;
                        }
                        if (attempts % 40000 === 0) self.postMessage({ type: 'progress', guess, attempts });
                        let carry = true;
                        for (let i = l - 1; i >= 0; i--) {
                            if (carry) {
                                idx[i]++;
                                if (idx[i] >= size) { idx[i] = 0; carry = true; }
                                else carry = false;
                            }
                        }
                        if (carry) done = true;
                    }
                }
                self.postMessage({ type: 'failure', attempts });
            };
        `;

        const blob = new Blob([wCode], { type: 'application/javascript' });
        worker = new Worker(URL.createObjectURL(blob));
        let lastUpdate = 0;

        worker.onmessage = ev => {
            const now = performance.now(), elapsed = (now - startT) / 1000;
            if (ev.data.type === 'progress') {
                if (now - lastUpdate > 80) {
                    $('stat-crack-attempts').textContent = ev.data.attempts.toLocaleString();
                    $('stat-crack-time').textContent = elapsed.toFixed(3) + 's';
                    $('stat-crack-speed').textContent = Math.round(ev.data.attempts / elapsed).toLocaleString();
                    $('stat-crack-progress').textContent = Math.min(100, (ev.data.attempts / totalCombos) * 100).toFixed(2) + '%';
                    hacker.textContent = ev.data.guess.split('').join(' ');
                    addLog(`Checking "${ev.data.guess}" (${ev.data.attempts.toLocaleString()} tried)`);
                    lastUpdate = now;
                }
            } else if (ev.data.type === 'success') {
                const dur = ev.data.duration / 1000;
                $('stat-crack-attempts').textContent = ev.data.attempts.toLocaleString();
                $('stat-crack-time').textContent = dur.toFixed(4) + 's';
                $('stat-crack-speed').textContent = Math.round(ev.data.attempts / dur).toLocaleString();
                $('stat-crack-progress').textContent = '100.00%';
                hacker.textContent = ev.data.guess.split('').join(' ');
                hacker.classList.add('solved');
                addLog(`[SUCCESS] Found match: "${ev.data.guess}"`, 'crack-success');
                addLog(`Time: ${dur.toFixed(4)}s, Speed: ${Math.round(ev.data.attempts/dur).toLocaleString()}/s`, 'crack-success');
                stopCrack('Solved');
            } else {
                addLog('Cracking failed', 'crack-failure');
                stopCrack('Failed');
            }
        };

        worker.onerror = err => { addLog(`Error: ${err.message}`, 'crack-failure'); stopCrack('Failed'); };
        worker.postMessage({ pwd: target });
    };

    startCrack.addEventListener('click', startCrackJob);
    cancelCrack.addEventListener('click', () => { addLog('Cracking aborted.', 'crack-failure'); stopCrack('Cancelled'); });
    pwdIn.dispatchEvent(new Event('input'));
});
