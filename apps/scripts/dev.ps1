# Run backend
Start-Process powershell -ArgumentList "uvicorn app.main:app --reload --port 8000" -WorkingDirectory "./apps/backend"

# Run frontend
Start-Process powershell -ArgumentList "npm run dev" -WorkingDirectory "./apps/frontend"
