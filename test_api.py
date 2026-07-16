import os
from dotenv import load_dotenv
from groq import Groq

load_dotenv('backend/.env')
client = Groq(api_key=os.getenv('GROQ_API_KEY'))

try:
    completion = client.chat.completions.create(
        messages=[{"role": "user", "content": "Generate a JSON object with key 'status'"}],
        model="llama-3.1-8b-instant",
        response_format={"type": "json_object"}
    )
    print("Success:", completion.choices[0].message.content)
except Exception as e:
    print("Error:", repr(e))
