from fastapi import FastAPI
from src.student_routes import router as student_router

app = FastAPI(
    title="Student Course Management API",
    description="REST API for managing students and courses",
    version="1.0.0"
)

app.include_router(student_router)

@app.get("/")
def home():
    return {"message": "Student Course Management API is running!"}