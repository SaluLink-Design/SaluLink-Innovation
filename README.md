# SaluLink Chronic Treatment App

An AI-powered clinical note analysis and treatment recommendation system built with Next.js and Python FastAPI.

## Features

- **Medical Term Extraction**: Uses ClinicalBERT NER model to extract medical entities from clinical notes
- **Condition Classification**: Classifies patient conditions into:
  - Cardiac Failure
  - Hypertension
  - Diabetes Insipidus
  - Diabetes Mellitus Type 1
  - Diabetes Mellitus Type 2
- **Treatment Recommendations**: Provides diagnostic procedures and medicines based on classified conditions
- **Modern UI**: Built with Next.js, TypeScript, and Tailwind CSS

## Prerequisites

- Node.js 18+ and npm
- Python 3.8+
- pip

## Setup Instructions

### 1. Install Frontend Dependencies

```bash
npm install
```

### 2. Install Backend Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 3. Run the Backend Server

```bash
cd backend
python main.py
```

The backend will start on `http://localhost:8000`

**Note**: The first time you run the backend, it will download the ClinicalBERT models (~1.5GB). This may take several minutes depending on your internet connection.

### 4. Run the Frontend Development Server

In a new terminal:

```bash
npm run dev
```

The frontend will start on `http://localhost:3000`

## Usage

1. Open `http://localhost:3000` in your browser
2. Enter or paste a clinical note in the text area (a sample note is pre-filled)
3. Click "Analyze Clinical Note"
4. View the results:
   - Predicted chronic condition
   - Extracted medical terms with confidence scores
   - Recommended diagnostic procedures
   - Recommended medicines with details

## Project Structure

```
.
├── app/                    # Next.js app directory
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   └── globals.css        # Global styles
├── components/            # React components
│   └── ClinicalNoteAnalyzer.tsx
├── backend/               # Python FastAPI backend
│   ├── main.py           # API server
│   └── requirements.txt  # Python dependencies
├── Cardiovascular and Endocrine Conditions.csv
├── Cardiovascular and Endocrine Medicine.csv
├── Cardiovascular and Endocrine Treatments.csv
└── package.json          # Node.js dependencies
```

## API Endpoints

### POST `/api/analyze`

Analyzes a clinical note and returns:

- Extracted medical terms
- Predicted condition
- Recommended treatments
- Recommended medicines

**Request Body:**

```json
{
  "clinical_note": "Patient: John Doe\nDOB: 01/15/1970\n..."
}
```

**Response:**

```json
{
  "extractedTerms": [...],
  "predictedCondition": "Hypertension",
  "recommendedTreatments": [...],
  "recommendedMedicines": [...],
  "diagnosticProcedures": [...]
}
```

## Technologies Used

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: FastAPI, Python
- **ML Models**:
  - `samrawal/bert-base-uncased_clinical-ner` for NER
  - `bionlp/bluebert_pubmed_mimic_uncased_L-12_H-768_A-12` for classification
- **Data**: CSV files for conditions, medicines, and treatments

## Notes

- The classification model may need fine-tuning on a labeled dataset for better accuracy
- Model loading takes time on first run
- Ensure CSV files are in the root directory

## License

MIT
