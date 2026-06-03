# Python Playground Workspace

A streamlined web-based Python IDE playground featuring a multi-theme interface, multi-file workspace simulation, and intelligent autocomplete.

![](./assests/main.png)

## Features

- **Python Runtime**: Powered by Pyodide (CPython WebAssembly).
- **Multi-File Support**: Simulate a multi-module environment with a `main.py` entry point.
- **Intelligent Autocomplete**: Context-aware suggestions for common Python keywords and workspace modules.
- **Multiple Themes**: Choose between VS Code Dark, VS Code Light, Cyberpunk Neon, and Oceanic Solarized themes.
- **Responsive Layout**: Adjustable split-pane design for editor and terminal.
- **File Management**: Create, delete, and download workspace files.

## Project Structure

```
pro_py_playground/
├── css/
│   └── style.css      # Custom styling and theme definitions
├── js/
│   └── script.js     # Core IDE logic and Pyodide integration
├── index.html         # Main entry point
└── README.md          # Project documentation
```

## How to Run

Simply open `index.html` in a modern web browser. The application will automatically initialize the Pyodide runtime and load the default workspace.

## Usage Tips

- **Run Code**: Click the "Run Project" button or use `Ctrl+Enter` (`Cmd+Enter` on Mac).
- **Autocomplete**: Start typing to see suggestions. Use `Arrow keys` to navigate and `Enter` or `Tab` to select.
- **Tabs**: Click on file tabs to switch between modules.
- **Resizing**: Drag the vertical bar between the editor and terminal to resize panels.
