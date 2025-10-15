from fastapi import FastAPI, HTTPException, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import psycopg2
import asyncio
import json

app = FastAPI()

# Allow frontend to access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)

# PostgreSQL connection parameters
db_config = {
    "host": "db",
    "database": "user_app",
    "user": "postgres",
    "password": "postgrespassword",
    "port": 5432
}

connections = []

class User(BaseModel):
    name: str
    age: int
    sex: str
    address: str
    comment: str

# --- New root route ---
@app.get("/")
def read_root():
    return {"message": "Backend is running!"}

# --- Optional health check ---
@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    connections.append(websocket)
    try:
        while True:
            await websocket.receive_text()
    except:
        connections.remove(websocket)

@app.post("/add_user")
def add_user(user: User):
    try:
        conn = psycopg2.connect(**db_config)
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO users (name, age, sex, address, comment) VALUES (%s, %s, %s, %s, %s)",
            (user.name, user.age, user.sex, user.address, user.comment)
        )
        conn.commit()
        cursor.close()
        conn.close()
        
        # Notify WebSocket clients
        data = json.dumps(user.dict())
        for ws in connections:
            asyncio.create_task(ws.send_text(data))
            
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/users")
def get_users():
    conn = psycopg2.connect(**db_config)
    cursor = conn.cursor()
    cursor.execute("SELECT id, name, age, sex, address, comment, created_at FROM users ORDER BY created_at DESC")
    result = [
        dict(zip([desc[0] for desc in cursor.description], row))
        for row in cursor.fetchall()
    ]
    cursor.close()
    conn.close()
    return result
