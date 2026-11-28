# Quick Note Application

A clean, responsive single-page notes app built with **HTML, CSS, JavaScript, Python (Flask), and SQLite**.

## Features
- Write and save notes without reloading the page.
- Notes are sent to a Python Flask backend through REST-style API requests.
- Notes are stored persistently in a local SQLite database (`notes.db`).
- View saved notes, search notes, and delete notes.
- Responsive layout for desktop and mobile screens.
- Input validation and helpful success/error messages.

## Requirements
- Python 3.9 or newer
- Visual Studio Code
- Internet connection only for the first-time installation of Flask

## Run in Visual Studio Code (Windows)

1. Extract `Quick_Note_Application.zip`.
2. Open the extracted `quick_note_application` folder in Visual Studio Code.
3. Open **Terminal → New Terminal**.
4. Create a virtual environment:

   ```powershell
   py -m venv .venv
   ```

5. Activate it:

   ```powershell
   .\.venv\Scripts\Activate.ps1
   ```

   If PowerShell blocks activation, run this once in the terminal and then activate again:

   ```powershell
   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
   .\.venv\Scripts\Activate.ps1
   ```

6. Install the dependency:

   ```powershell
   pip install -r requirements.txt
   ```

7. Start the application:

   ```powershell
   python app.py
   ```

8. Open this address in your browser:

   **http://127.0.0.1:5000**

## Run on macOS / Linux

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

Then visit **http://127.0.0.1:5000**.

## Project structure

```text
quick_note_application/
├── app.py                 # Flask backend and API endpoints
├── requirements.txt       # Python dependency
├── README.md              # Setup and project guide
├── templates/
│   └── index.html         # Single-page app structure
└── static/
    ├── style.css          # Responsive interface styling
    └── app.js             # Frontend interactions and API calls
```

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/notes` | Return all saved notes |
| POST | `/api/notes` | Save a new note |
| DELETE | `/api/notes/<id>` | Delete a note |

The SQLite database and its `notes` table are created automatically the first time the server starts.

## Important
Keep the terminal running while using the application. Press `Ctrl + C` in the terminal to stop the Flask server.
