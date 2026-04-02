FROM python:3.9-slim

# Bikin folder kerja di dalam server
WORKDIR /app

# Copy file requirements dan install library
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy folder backend lo ke dalam server
COPY backend/ ./backend/

# Hugging Face mewajibkan aplikasi berjalan di port 7860
EXPOSE 7860

# Jalankan FastAPI
CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "7860"]