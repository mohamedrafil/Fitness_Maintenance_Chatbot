import requests
import sys

print("=" * 50)
print("SYSTEM HEALTH CHECK")
print("=" * 50)

print("\n1. Checking Ollama connection...")
try:
    response = requests.get('http://localhost:11434/api/tags', timeout=5)
    if response.status_code == 200:
        models = response.json()
        print(f"✅ Ollama is running")
        print(f"   Models: {models}")
    else:
        print(f"❌ Ollama returned status {response.status_code}")
except Exception as e:
    print(f"❌ Ollama is NOT running")
    print(f"   Error: {e}")
    print(f"   Fix: Open another terminal and run: ollama serve")

print("\n2. Checking Flask backend...")
try:
    response = requests.get('http://localhost:5000/health', timeout=5)
    if response.status_code == 200:
        print(f"✅ Flask backend is running")
    else:
        print(f"❌ Flask returned status {response.status_code}")
except Exception as e:
    print(f"❌ Flask backend is NOT running")
    print(f"   Error: {e}")
    print(f"   Fix: Run backend: cd backend && python app.py")

print("\n3. Checking frontend...")
try:
    response = requests.get('http://localhost:5000/', timeout=5)
    if response.status_code == 200:
        print(f"✅ Frontend is being served from Flask")
    else:
        print(f"❌ Frontend returned status {response.status_code}")
except Exception as e:
    print(f"❌ Cannot access frontend")
    print(f"   Error: {e}")

print("\n" + "=" * 50)
print("SUMMARY")
print("=" * 50)
print("If Ollama is down, start it:")
print("  ollama serve")
print("\nIf Flask is down, start it:")
print("  cd backend")
print("  python app.py")
print("\nThen visit: http://localhost:5000")
print("=" * 50)
