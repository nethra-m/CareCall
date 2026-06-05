from tinydb import TinyDB, Query

db = TinyDB('carecall.json')
patients_table = db.table('patients')
bookings_table = db.table('bookings')

Patient = Query()
Booking = Query()

def get_patient(name: str):
    results = patients_table.search(Patient.name == name.lower())
    return results[0] if results else None

def save_patient(name: str, preferences: dict):
    existing = get_patient(name)
    if existing:
        patients_table.update(preferences, Patient.name == name.lower())
    else:
        patients_table.insert({"name": name.lower(), **preferences})

def save_booking(patient_name: str, doctor: str, day: str, time: str):
    bookings_table.insert({
        "patient": patient_name.lower(),
        "doctor": doctor,
        "day": day,
        "time": time,
        "status": "confirmed"
    })

def get_all_bookings():
    return bookings_table.all()

def get_patient_bookings(name: str):
    return bookings_table.search(Booking.patient == name.lower())
