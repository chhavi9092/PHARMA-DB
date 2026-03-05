import urllib.request
try:
    with urllib.request.urlopen("http://localhost:8000/api/subdomains?domain_id=1") as response:
        html = response.read()
        print("Response:", html)
except Exception as e:
    print("Error:", e)
