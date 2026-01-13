const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');


function createWindow() {
    const win = new BrowserWindow({
        width: 1280,
        height: 720,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'), // Security Bridge
            nodeIntegration: false,
            contextIsolation: true
        }
    });

    win.loadFile('index.html');
}

app.whenReady().then(createWindow);

// --- API LISTENERS (The Bridge) ---

// 1. Save Image Listener
ipcMain.handle('save-image', async (event, { dataUrl, filename }) => {
    // Strip the "data:image/png;base64," header
    const base64Data = dataUrl.replace(/^data:image\/png;base64,/, "");
    const filePath = path.join(app.getPath('pictures'), 'Microscope_Projects', filename);
    
    // Ensure directory exists
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    // Write file
    fs.writeFileSync(filePath, base64Data, 'base64');
    return filePath; // Tell frontend where it saved
});

// 2. Save Project Metadata Listener
ipcMain.handle('save-metadata', async (event, { filename, jsonData }) => {
    const filePath = path.join(app.getPath('pictures'), 'Microscope_Projects', filename);
    fs.writeFileSync(filePath, JSON.stringify(jsonData, null, 2));
    return filePath;
});

// 1. Open Connection (Update path to match your ESP32, e.g., /dev/tty.usbserial...)
const port = new SerialPort({ path: '/dev/tty.SLAB_USBtoUART', baudRate: 115200 });
const parser = port.pipe(new ReadlineParser({ delimiter: '\n' }));

// 2. Listen for "Print" statements from ESP32
parser.on('data', (line) => {
    console.log('ESP32 says:', line);
    // Optional: Send this data to Frontend to update HUD
});

// 3. Add API Listener for Frontend Commands
ipcMain.handle('send-command', async (event, commandString) => {
    port.write(commandString + '\n');
    return "Sent: " + commandString;
});