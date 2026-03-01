import os
from pathlib import Path
from dotenv import load_dotenv

# Load .env file from the backend directory
env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=env_path)

# API URLs
ROBOTS_API = "https://yw4sjjn8di.execute-api.us-west-2.amazonaws.com/dev/getRobotsTxtContent"
CRAWL_API = "https://uj7g3udyerh3nduhtbj76wp7f40bcrie.lambda-url.us-west-2.on.aws/"
FETCH_HTML_API = "https://qbrofp25nmeyjhc2dwg5a3r57e0vdadz.lambda-url.us-west-2.on.aws/"
TRANSLATE_API = "https://yw4sjjn8di.execute-api.us-west-2.amazonaws.com/dev/translate"
AI_RESPONSE_API = "https://yw4sjjn8di.execute-api.us-west-2.amazonaws.com/dev/aiResponse"

# API Keys from environment variables
ROBOTS_API_KEY = os.environ.get("ROBOTS_API_KEY", "")
FETCH_HTML_API_KEY = os.environ.get("FETCH_HTML_API_KEY", "")
AI_API_KEY = os.environ.get("AI_API_KEY", "")

REQUEST_TIMEOUT = 120.0
