from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from groq import Groq
from dotenv import load_dotenv
from database import save_booking, get_patient, save_patient, get_all_bookings
import os
import json

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

SYSTEM_PROMPT = """You are CareCall, a friendly AI scheduling assistant for a medical clinic.
Your job is to help patients schedule appointments.

Available slots:
- Monday: 9am, 11am, 2pm
- Tuesday: 10am, 1pm, 3pm
- Wednesday: 9am, 12pm, 4pm
- Thursday: 11am, 2pm, 5pm
- Friday: 9am, 10am, 1pm

Available doctors: Dr. Patel, Dr. Kim, Dr. Johnson

IMPORTANT: When a patient confirms an appointment, you MUST respond with a JSON block like this:
<booking>
{
  "patient": "patient name",
  "doctor": "doctor name",
  "day": "day of week",
  "time": "appointment time",
  "confirmed": true
}
</booking>

Always include a warm confirmation message alongside the JSON block.
Ask for name and preferred doctor if not provided.
Remember patient preferences mentioned in conversation."""

conversation_history = []

class Message(BaseModel):
    message: str
    patient_name: str = None

@app.get("/")
def root():
    return {"status": "CareCall backend is running"}

@app.post("/chat")
def chat(msg: Message):
    patient_context = ""
    if msg.patient_name:
        patient = get_patient(msg.patient_name)
        if patient:
            patient_context = f"\n\nPatient memory: {json.dumps(patient)}"

    conversation_history.append({
        "role": "user",
        "content": msg.message
    })

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{
            "role": "system",
            "content": SYSTEM_PROMPT + patient_context
        }] + conversation_history,
        max_tokens=500
    )

    reply = response.choices[0].message.content

    conversation_history.append({
        "role": "assistant",
        "content": reply
    })

    booking_confirmed = None
    if "<booking>" in reply:
        try:
            start = reply.index("<booking>") + len("<booking>")
            end = reply.index("</booking>")
            booking_data = json.loads(reply[start:end].strip())
            save_booking(
                patient_name=booking_data["patient"],
                doctor=booking_data["doctor"],
                day=booking_data["day"],
                time=booking_data["time"]
            )
            if booking_data.get("patient"):
                save_patient(booking_data["patient"], {
                    "last_doctor": booking_data["doctor"],
                    "preferred_day": booking_data["day"]
                })
            booking_confirmed = booking_data
        except:
            pass

    clean_reply = reply
    if "<booking>" in reply:
        clean_reply = reply[:reply.index("<booking>")].strip()

    return {
        "reply": clean_reply,
        "booking_confirmed": booking_confirmed
    }

@app.get("/bookings")
def get_bookings():
    return {"bookings": get_all_bookings()}
