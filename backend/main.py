from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from report_logic import generate_report

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dummy client name map
CLIENTS = {
    1: "Ravi Kumar",
    2: "Anjali Sharma",
    3: "Amit Patel",
    4: "Sneha Desai"
}

class ReportRequest(BaseModel):
    client_id: int
    quarter: str

@app.post("/generate_report")
def get_report(data: ReportRequest):
    report_data = generate_report(data.client_id, data.quarter)
    report_data["client_name"] = CLIENTS.get(data.client_id, "Unknown Client")
    return report_data
