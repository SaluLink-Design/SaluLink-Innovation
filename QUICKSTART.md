# Quick Start Guide

## Prerequisites Check

Make sure you have:
- ✅ Node.js 18+ installed (`node --version`)
- ✅ Python 3.8+ installed (`python --version`)
- ✅ pip installed (`pip --version`)

## Installation Steps

### 1. Install Frontend Dependencies
```bash
npm install
```

### 2. Install Backend Dependencies
```bash
cd backend
pip install -r requirements.txt
cd ..
```

## Running the Application

### Option 1: Use the Startup Scripts

**On macOS/Linux:**
```bash
./start.sh
```

**On Windows:**
```bash
start.bat
```

### Option 2: Manual Start

**Terminal 1 - Backend:**
```bash
cd backend
python main.py
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

## Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## First Run Notes

⚠️ **Important**: The first time you run the backend, it will download ClinicalBERT models (~1.5GB). This may take 5-10 minutes depending on your internet connection.

The models will be cached for future runs, so subsequent starts will be much faster.

## Troubleshooting

### Backend won't start
- Make sure Python dependencies are installed: `pip install -r backend/requirements.txt`
- Check that CSV files are in the root directory
- Ensure port 8000 is not already in use

### Frontend won't start
- Make sure Node.js dependencies are installed: `npm install`
- Check that port 3000 is not already in use
- Try deleting `node_modules` and running `npm install` again

### Models won't download
- Check your internet connection
- The models are downloaded from Hugging Face - ensure you can access huggingface.co
- Check available disk space (need at least 2GB free)

### API connection errors
- Make sure the backend is running before starting the frontend
- Check that CORS is properly configured in `backend/main.py`
- Verify the API URL in `components/ClinicalNoteAnalyzer.tsx` matches your backend URL

## Testing

Try the sample clinical note that's pre-filled in the text area, or enter your own clinical note to test the system.

