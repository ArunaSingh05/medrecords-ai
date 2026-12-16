from fastapi import FastAPI

app = FastAPI(title="MedRecords AI")


@app.get("/health")
def health():
    return {"status": "ok"}
