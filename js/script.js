let pyodideInstance = null;
let selectedActiveThemeClass = 'theme-vsc-dark';

// Multi-file simulation environment core storage registers
let workspaceFiles = {
    "main.py": `# Main Cross-Module Entry Point\nimport math_utils\n\nprint("Executing code stack with custom autocomplete values!")\nprint("-" * 50)\n\nbase_value = 12\n\n# Call functions directly from our custom secondary file module\nresult = math_utils.calculate_square(base_value)\n\nprint(f"Base argument passed: {base_value}")\nprint(f"Result computed in math_utils.py module: {result}")\n`,
    "math_utils.py": `# Mathematical Transformations Module Layout\n\ndef calculate_square(val):\n    """Computes the square product of a numeric parameter."""\n    return val * val\n`
};
let currentActiveFile = "main.py";

// Autocomplete keywords system vocabulary registry
const autocompleteDictionary = [
    "print", "def", "import", "return", "from", "for", "while", "if", "elif", "else", 
    "math_utils", "calculate_square", "base_value", "result", "range", "len", "append", 
    "class", "def __init__(self):", "True", "False", "None", "as", "with", "open"
];
let currentSuggestionIndex = 0;

// --- Tabs Navigation Layer Layout Matrix ---
function renderWorkspaceTabs() {
    const container = document.getElementById('tabs-container');
    container.innerHTML = '';

    Object.keys(workspaceFiles).forEach(filename => {
        const isActive = filename === currentActiveFile;
        const tab = document.createElement('div');
        
        // Explicitly bind theme colors dynamically to wipe out contrast clipping bugs
        tab.style.backgroundColor = isActive ? "var(--bg-tab-active)" : "var(--bg-tab-inactive)";
        tab.style.color = isActive ? "var(--text-active)" : "var(--text-inactive)";
        
        tab.className = `h-full flex items-center gap-2 px-4 text-xs font-mono border-r vsc-border cursor-pointer transition-all shrink-0 ${
            isActive ? 'font-semibold' : 'opacity-80'
        }`;
        
        tab.innerHTML = `<span class="text-indigo-500 text-[10px]">&#965c;</span> <span onclick="switchActiveFile('${filename}')">${filename}</span>`;
        
        if (filename !== 'main.py') {
            const deleteBtn = document.createElement('span');
            deleteBtn.innerHTML = '&times;';
            deleteBtn.className = 'ml-2 text-slate-400 hover:text-rose-500 font-bold cursor-pointer';
            deleteBtn.onclick = (e) => {
                e.stopPropagation();
                removeFileFromWorkspace(filename);
            };
            tab.appendChild(deleteBtn);
        }
        
        container.appendChild(tab);
    });
}

function switchActiveFile(filename) {
    saveCurrentFileState();
    currentActiveFile = filename;
    document.getElementById('editor').value = workspaceFiles[filename];
    closeSuggestions();
    renderWorkspaceTabs();
}

function saveCurrentFileState() {
    workspaceFiles[currentActiveFile] = document.getElementById('editor').value;
}

function promptCreateFile() {
    let filename = prompt("Enter design module name (e.g., helpers.py):");
    if (!filename) return;
    filename = filename.trim().replace(/[^a-zA-Z0-9_.]/g, '').toLowerCase();
    if (!filename.endsWith('.py')) filename += '.py';

    if (workspaceFiles[filename]) {
        alert("Target file already allocated inside runtime workspace registers.");
        return;
    }

    workspaceFiles[filename] = `# Module file: ${filename}\n\ndef generic_hook():\n    return "Module up and running"\n`;
    switchActiveFile(filename);
}

function removeFileFromWorkspace(filename) {
    if (filename === 'main.py') return;
    if (confirm(`Confirm deletion extraction of module ${filename}?`)) {
        delete workspaceFiles[filename];
        if (currentActiveFile === filename) currentActiveFile = 'main.py';
        switchActiveFile(currentActiveFile);
    }
}

// --- Intelligent Autocomplete Core Suggestion Logic ---
function handleEditorInput() {
    saveCurrentFileState();
    const editor = document.getElementById('editor');
    const val = editor.value;
    const pos = editor.selectionStart;

    const textBeforeCaret = val.substring(0, pos);
    const matches = textBeforeCaret.match(/([a-zA-Z0-9_]+)$/);

    if (!matches) {
        closeSuggestions();
        return;
    }

    const activeQuery = matches[1].toLowerCase();
    const filteringMatches = autocompleteDictionary.filter(item => 
        item.toLowerCase().startsWith(activeQuery) && item.toLowerCase() !== activeQuery
    );

    if (filteringMatches.length === 0) {
        closeSuggestions();
        return;
    }

    renderSuggestionsOverlay(filteringMatches, editor, pos - activeQuery.length);
}

function renderSuggestionsOverlay(matches, editor, matchStartPos) {
    const box = document.getElementById('suggestion-box');
    box.innerHTML = '';
    box.classList.remove('hidden');
    box.classList.add('flex');
    currentSuggestionIndex = 0;

    const coordinates = getCaretCoordinates(editor);
    box.style.left = Math.min(coordinates.left + 15, editor.clientWidth - 240) + 'px';
    box.style.top = Math.min(coordinates.top + 25, editor.clientHeight - 170) + 'px';

    matches.forEach((item, index) => {
        const node = document.createElement('div');
        node.className = `suggest-item px-3 py-1.5 cursor-pointer font-mono text-[11px] transition-colors ${
            index === 0 ? 'bg-indigo-600/20 font-semibold border-l-2 border-indigo-500' : ''
        }`;
        node.innerHTML = `<span>&#128174;</span> ${item}`;
        
        node.onclick = () => insertSuggestion(item, matchStartPos);
        box.appendChild(node);
    });

    box.setAttribute('data-start', matchStartPos);
    box.setAttribute('data-matches', JSON.stringify(matches));
}

function insertSuggestion(word, startPos) {
    const editor = document.getElementById('editor');
    const val = editor.value;
    const currentCaret = editor.selectionStart;

    const updatedString = val.substring(0, startPos) + word + val.substring(currentCaret);
    editor.value = updatedString;
    
    const targetPos = startPos + word.length;
    editor.setSelectionRange(targetPos, targetPos);
    
    saveCurrentFileState();
    closeSuggestions();
    editor.focus();
}

function closeSuggestions() {
    const box = document.getElementById('suggestion-box');
    box.classList.add('hidden');
    box.classList.remove('flex');
}

function handleEditorKeys(e) {
    const box = document.getElementById('suggestion-box');
    if (box.classList.contains('hidden')) return;

    const matches = JSON.parse(box.getAttribute('data-matches') || '[]');
    const startPos = parseInt(box.getAttribute('data-start') || '0');
    const items = box.querySelectorAll('.suggest-item');

    if (e.key === 'ArrowDown') {
        e.preventDefault();
        items[currentSuggestionIndex].className = "suggest-item px-3 py-1.5 cursor-pointer font-mono text-[11px]";
        currentSuggestionIndex = (currentSuggestionIndex + 1) % matches.length;
        items[currentSuggestionIndex].className = "suggest-item px-3 py-1.5 cursor-pointer font-mono text-[11px] bg-indigo-600/20 font-semibold border-l-2 border-indigo-500";
        items[currentSuggestionIndex].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        items[currentSuggestionIndex].className = "suggest-item px-3 py-1.5 cursor-pointer font-mono text-[11px]";
        currentSuggestionIndex = (currentSuggestionIndex - 1 + matches.length) % matches.length;
        items[currentSuggestionIndex].className = "suggest-item px-3 py-1.5 cursor-pointer font-mono text-[11px] bg-indigo-600/20 font-semibold border-l-2 border-indigo-500";
        items[currentSuggestionIndex].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        if (matches[currentSuggestionIndex]) {
            insertSuggestion(matches[currentSuggestionIndex], startPos);
        }
    } else if (e.key === 'Escape') {
        e.preventDefault();
        closeSuggestions();
    }
}

function getCaretCoordinates(element) {
    const pos = element.selectionStart;
    const text = element.value.substring(0, pos);
    const lines = text.split('\n');
    const currentLine = lines.length;
    const currentCol = lines[lines.length - 1].length;
    
    return {
        left: currentCol * 7.8,
        top: (currentLine - 1) * 22
    };
}

// --- Adjustable Split Layout Resizer Logic ---
const resizer = document.getElementById('layout-resizer');
const leftPanel = document.getElementById('left-panel');
const rightPanel = document.getElementById('right-panel');

resizer.addEventListener('mousedown', (e) => {
    e.preventDefault();
    document.body.style.cursor = 'col-resize';
    window.addEventListener('mousemove', handleResizeDrag);
    window.addEventListener('mouseup', stopResizeDrag);
});

function handleResizeDrag(e) {
    const containerWidth = window.innerWidth; 
    let leftWidthPixels = e.clientX; 
    
    const minWidth = 200;
    const maxWidth = containerWidth - 200;
    if (leftWidthPixels < minWidth) leftWidthPixels = minWidth;
    if (leftWidthPixels > maxWidth) leftWidthPixels = maxWidth;

    const leftPercentage = (leftWidthPixels / containerWidth) * 100;
    const rightPercentage = 100 - leftPercentage;

    leftPanel.style.width = `${leftPercentage}%`;
    rightPanel.style.width = `${rightPercentage}%`;
}

function stopResizeDrag() {
    document.body.style.cursor = '';
    window.removeEventListener('mousemove', handleResizeDrag);
    window.removeEventListener('mouseup', stopResizeDrag);
}

// --- Multi-Theme Selection Swapper Engine Utility ---
function applySelectedWorkspaceTheme() {
    const bodyNode = document.body;
    const chosenThemeSelectorValue = document.getElementById('theme-selector').value;
    
    // Re-assign target theme base definitions classes cleanly
    bodyNode.className = `${chosenThemeSelectorValue} h-screen flex flex-col overflow-hidden select-none font-sans`;
    
    // Trigger tabs re-renders to align color variables parameters instantly
    renderWorkspaceTabs();
}

// --- Pyodide Core Loader Engine ---
async function bootstrapPythonEngine() {
    const statusIndicator = document.getElementById('runtime-status');
    const runPipelineBtn = document.getElementById('run-btn');
    const terminalConsole = document.getElementById('console-output');

    try {
        pyodideInstance = await loadPyodide();
        
        statusIndicator.className = "flex items-center gap-1.5 text-emerald-300";
        statusIndicator.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Engine Active';
        runPipelineBtn.disabled = false;
        
        terminalConsole.textContent = "Workspace initialization complete. Core engine systems standing by.";
        
        document.getElementById('editor').value = workspaceFiles[currentActiveFile];
        renderWorkspaceTabs();
    } catch (fault) {
        statusIndicator.className = "flex items-center gap-1.5 text-rose-300";
        statusIndicator.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-rose-400"></span> Core Failure';
        terminalConsole.textContent = `WASM Engine Initialization Failure:\n${fault.message}`;
    }
}

async function executePythonWorkspace() {
    if (!pyodideInstance) return;
    saveCurrentFileState();
    closeSuggestions();

    const terminalConsole = document.getElementById('console-output');
    terminalConsole.textContent = "Building memory structure registers and mapping references...";

    try {
        await pyodideInstance.runPythonAsync(`
            import sys
            import io
            sys.stdout = io.StringIO()
            sys.stderr = io.StringIO()
        `);

        for (const [filename, fileContent] of Object.entries(workspaceFiles)) {
            pyodideInstance.FS.writeFile(filename, fileContent, { encoding: 'utf8' });
        }

        await pyodideInstance.runPythonAsync(`
            with open("main.py", "r") as entry_file:
                exec(entry_file.read(), {})
        `);

        const stdout = await pyodideInstance.runPythonAsync(`sys.stdout.getvalue()`);
        const stderr = await pyodideInstance.runPythonAsync(`sys.stderr.getvalue()`);

        let outputTextResponse = "";
        if (stdout) outputTextResponse += stdout;
        if (stderr) outputTextResponse += `Runtime Execution Error Trace:\n${stderr}`;
        if (!stdout && !stderr) outputTextResponse = "Code execution terminated cleanly with zero output markers.";

        terminalConsole.textContent = outputTextResponse;
    } catch (err) {
        terminalConsole.textContent = `Compilation Layer Execution Error:\n${err.message}`;
    }
}

function downloadActiveFile() {
    saveCurrentFileState();
    const blob = new Blob([workspaceFiles[currentActiveFile]], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentActiveFile;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function wipeTerminalLogs() {
    document.getElementById('console-output').textContent = "Terminal buffer wiped. Ready to trace workflows.";
}

// Setup textarea listeners to catch Tab indentations cleanly
document.getElementById('editor').addEventListener('keydown', function(e) {
    if (e.key === 'Tab') {
        e.preventDefault();
        const start = this.selectionStart;
        const end = this.selectionEnd;
        this.value = this.value.substring(0, start) + "\t" + this.value.substring(end);
        this.selectionStart = this.selectionEnd = start + 1;
        saveCurrentFileState();
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        executePythonWorkspace();
    }
});

window.onload = bootstrapPythonEngine;