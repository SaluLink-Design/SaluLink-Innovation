from fastapi import FastAPI, HTTPException  # pyright: ignore[reportMissingImports]
from fastapi.middleware.cors import CORSMiddleware  # pyright: ignore[reportMissingImports]
from pydantic import BaseModel
import pandas as pd  # pyright: ignore[reportMissingImports]
import os
from transformers import pipeline, AutoTokenizer, AutoModelForSequenceClassification
import torch

app = FastAPI(title="SaluLink Chronic Treatment API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load CSV files
# Get the directory where this script is located
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
# Go up one level to get the project root
PROJECT_ROOT = os.path.dirname(SCRIPT_DIR)

try:
    conditions_df = pd.read_csv(
        os.path.join(PROJECT_ROOT, "Cardiovascular and Endocrine Conditions.csv")
    )
    medicines_df = pd.read_csv(
        os.path.join(PROJECT_ROOT, "Cardiovascular and Endocrine Medicine.csv")
    )
    treatments_df = pd.read_csv(
        os.path.join(PROJECT_ROOT, "Cardiovascular and Endocrine Treatments.csv")
    )
except Exception as e:
    print(f"Warning: Could not load CSV files: {e}")
    conditions_df = pd.DataFrame()
    medicines_df = pd.DataFrame()
    treatments_df = pd.DataFrame()

# Initialize models
print("Loading ClinicalBERT models...")
try:
    # NER pipeline for medical term extraction
    ner_pipeline = pipeline(
        "ner",
        model="samrawal/bert-base-uncased_clinical-ner",
        aggregation_strategy="simple",
    )
    
    # Classification model
    model_name_classification = "bionlp/bluebert_pubmed_mimic_uncased_L-12_H-768_A-12"
    conditions = [
        "Cardiac Failure",
        "Hypertension",
        "Diabetes Insipidus",
        "Diabetes Mellitus Type 1",
        "Diabetes Mellitus Type 2",
    ]
    id2label = {i: condition for i, condition in enumerate(conditions)}
    label2id = {condition: i for i, condition in enumerate(conditions)}
    
    tokenizer_classification = AutoTokenizer.from_pretrained(model_name_classification)
    model_classification = AutoModelForSequenceClassification.from_pretrained(
        model_name_classification,
        num_labels=len(conditions),
        id2label=id2label,
        label2id=label2id,
    )
    model_classification.eval()
    
    print("Models loaded successfully!")
except Exception as e:
    print(f"Warning: Could not load models: {e}")
    ner_pipeline = None
    tokenizer_classification = None
    model_classification = None


class ClinicalNoteRequest(BaseModel):
    clinical_note: str


def extract_medical_terms(text: str):
    """Extract medical terms using NER pipeline"""
    if ner_pipeline is None:
        return []
    try:
        entities = ner_pipeline(text)
        return entities
    except Exception as e:
        print(f"Error extracting medical terms: {e}")
        return []


def classify_condition(text: str):
    """Classify condition using ClinicalBERT"""
    if tokenizer_classification is None or model_classification is None:
        return "Hypertension"  # Default fallback
    
    try:
        inputs = tokenizer_classification(
            text, return_tensors="pt", truncation=True, padding=True, max_length=512
        )
        
        with torch.no_grad():
            outputs = model_classification(**inputs)
            logits = outputs.logits
        
        predicted_label_id = torch.argmax(logits, dim=1).item()
        predicted_condition = model_classification.config.id2label[predicted_label_id]
        return predicted_condition
    except Exception as e:
        print(f"Error classifying condition: {e}")
        return "Hypertension"  # Default fallback


def recommend_treatment(condition: str):
    """Get recommended treatments from CSV"""
    if treatments_df.empty:
        return []
    
    try:
        filtered = treatments_df[
            treatments_df["CONDITION"].str.contains(condition, case=False, na=False)
        ]
        if not filtered.empty:
            treatments = filtered["DIAGNOSTIC BASKET"].dropna().unique().tolist()
            return [t for t in treatments if t and str(t).strip()]
        return []
    except Exception as e:
        print(f"Error getting treatments: {e}")
        return []


def recommend_medicines(condition: str):
    """Get recommended medicines from CSV"""
    if medicines_df.empty:
        return []
    
    try:
        filtered = medicines_df[
            medicines_df["CHRONIC DISEASE LIST CONDITION"]
            .str.contains(condition, case=False, na=False)
        ]
        if not filtered.empty:
            return filtered.to_dict("records")
        return []
    except Exception as e:
        print(f"Error getting medicines: {e}")
        return []


@app.get("/")
def read_root():
    return {"message": "SaluLink Chronic Treatment API", "status": "running"}


@app.post("/api/analyze")
def analyze_clinical_note(request: ClinicalNoteRequest):
    """Analyze clinical note and return results"""
    try:
        clinical_note = request.clinical_note
        
        # Extract medical terms
        extracted_terms = extract_medical_terms(clinical_note)
        
        # Classify condition
        predicted_condition = classify_condition(clinical_note)
        
        # Get recommendations
        recommended_treatments = recommend_treatment(predicted_condition)
        recommended_medicines = recommend_medicines(predicted_condition)
        
        # Get diagnostic procedures
        diagnostic_procedures = []
        if not treatments_df.empty:
            try:
                filtered = treatments_df[
                    treatments_df["CONDITION"]
                    .str.contains(predicted_condition, case=False, na=False)
                ]
                if not filtered.empty:
                    diagnostic_procedures = (
                        filtered["DIAGNOSTIC BASKET"].dropna().unique().tolist()
                    )
                    diagnostic_procedures = [
                        p for p in diagnostic_procedures if p and str(p).strip()
                    ]
            except Exception as e:
                print(f"Error getting diagnostic procedures: {e}")
        
        return {
            "extractedTerms": extracted_terms,
            "predictedCondition": predicted_condition,
            "recommendedTreatments": recommended_treatments,
            "recommendedMedicines": recommended_medicines,
            "diagnosticProcedures": diagnostic_procedures,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn  # pyright: ignore[reportMissingImports]
    
    uvicorn.run(app, host="0.0.0.0", port=8000)

