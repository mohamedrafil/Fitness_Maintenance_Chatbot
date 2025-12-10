import requests
import json
from typing import Optional

OLLAMA_BASE_URL = "http://localhost:11434"
MODEL_NAME = "llama3.2"

class LLMService:
    
    @staticmethod
    def generate_response(prompt: str, stream: bool = False) -> str:
        url = f"{OLLAMA_BASE_URL}/api/generate"
        
        payload = {
            "model": MODEL_NAME,
            "prompt": prompt,
            "stream": stream
        }
        
        try:
            response = requests.post(url, json=payload, timeout=120)
            response.raise_for_status()
            
            if stream:
                result = ""
                for line in response.iter_lines():
                    if line:
                        data = json.loads(line)
                        result += data.get("response", "")
                return result
            else:
                data = response.json()
                return data.get("response", "")
        
        except requests.exceptions.RequestException as e:
            raise Exception(f"LLM service error: {str(e)}")
    
    @staticmethod
    def check_llm_connection() -> bool:
        try:
            response = requests.get(f"{OLLAMA_BASE_URL}/api/tags", timeout=5)
            return response.status_code == 200
        except:
            return False
