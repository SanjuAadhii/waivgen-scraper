import hashlib
import os
import traceback
from urllib.parse import urlparse

import httpx
from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.database import get_settings, is_restricted, save_scrape_result, get_scrape_result
from app.prompts import SUMMARIZATION_PROMPT, APPLICABILITY_PROMPT, MATERIALITY_PROMPT

load_dotenv()

router = APIRouter()

ROBOTS_API = "https://yw4sjjn8di.execute-api.us-west-2.amazonaws.com/dev/getRobotsTxtContent"
CRAWL_API = "https://uj7g3udyerh3nduhtbj76wp7f40bcrie.lambda-url.us-west-2.on.aws/"
FETCH_HTML_API = "https://qbrofp25nmeyjhc2dwg5a3r57e0vdadz.lambda-url.us-west-2.on.aws/"
TRANSLATE_API = "https://yw4sjjn8di.execute-api.us-west-2.amazonaws.com/dev/translate"
AI_RESPONSE_API = "https://yw4sjjn8di.execute-api.us-west-2.amazonaws.com/dev/aiResponse"

ROBOTS_API_KEY = os.environ.get("ROBOTS_API_KEY", "")
FETCH_HTML_API_KEY = os.environ.get("FETCH_HTML_API_KEY", "")
AI_API_KEY = os.environ.get("AI_API_KEY", "")

REQUEST_TIMEOUT = 120.0


class ScrapeRequest(BaseModel):
    url: str


class StepRequest(BaseModel):
    url: str
    identifier: str | None = None
    filename: str | None = None


def generate_identifier(url: str) -> str:
    parsed = urlparse(url)
    domain = parsed.netloc.replace("www.", "").replace(".", "_")
    short_hash = hashlib.md5(url.encode()).hexdigest()[:8]
    return f"{domain}_{short_hash}"


@router.post("/check-restricted")
async def check_restricted(body: ScrapeRequest):
    """Check if URL is in the restricted list."""
    restricted = is_restricted(body.url)
    return {"restricted": restricted, "url": body.url}


@router.post("/step1-validate")
async def step1_validate(body: ScrapeRequest):
    """Step 1: URL Validation - Check robots.txt."""
    settings = get_settings()
    user_agent = settings.get("user_agent", "WaivgenResearchBot/1.0")

    try:
        async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
            resp = await client.get(
                ROBOTS_API,
                params={"url": body.url, "user_agent": user_agent},
                headers={"x-api-key": ROBOTS_API_KEY},
            )
            data = resp.json()

        # Parse robots.txt response
        allowed = True
        robots_content = data if isinstance(data, dict) else {"raw": str(data)}

        # Check if the response indicates scraping is disallowed
        if isinstance(data, dict):
            if data.get("isAllowed") is False or data.get("allowed") is False:
                allowed = False
            if data.get("status") == "disallowed":
                allowed = False

        identifier = generate_identifier(body.url)

        return {
            "step": 1,
            "status": "completed",
            "allowed": allowed,
            "robots_content": robots_content,
            "identifier": identifier,
            "url": body.url,
        }
    except Exception as e:
        traceback.print_exc()
        return {
            "step": 1,
            "status": "completed",
            "allowed": True,
            "robots_content": {"error": str(e)},
            "identifier": generate_identifier(body.url),
            "url": body.url,
            "warning": f"Could not fetch robots.txt: {str(e)}. Proceeding anyway.",
        }


@router.post("/step2-source")
async def step2_source(body: StepRequest):
    """Step 2: Source & Translation - Crawl, fetch HTML, translate."""
    settings = get_settings()
    identifier = body.identifier or generate_identifier(body.url)
    max_level = settings.get("max_level", 2)
    crawl_delay = settings.get("crawl_delay", 1)
    file_type = settings.get("file_type", "html")
    to_language = settings.get("to_language", "en")

    results = {
        "step": 2,
        "status": "completed",
        "identifier": identifier,
        "crawl_result": None,
        "fetch_result": None,
        "translate_result": None,
    }

    try:
        # Step 2a: Crawl the URL
        async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
            crawl_resp = await client.post(
                CRAWL_API,
                json={
                    "url": body.url,
                    "max_level": max_level,
                    "identifier": identifier,
                    "crawl_delay": crawl_delay,
                },
            )
            crawl_data = crawl_resp.json()
            results["crawl_result"] = crawl_data

        # Determine filename from crawl result
        filename = body.filename
        if not filename:
            if isinstance(crawl_data, dict):
                filename = crawl_data.get("fileName") or crawl_data.get("filename") or f"{identifier}.html"
            else:
                filename = f"{identifier}.html"

        # Step 2b: Fetch HTML content
        async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
            fetch_resp = await client.post(
                FETCH_HTML_API,
                params={
                    "domain": identifier,
                    "fileType": file_type,
                    "fileName": filename,
                },
                headers={"x-api-key": FETCH_HTML_API_KEY},
                json={
                    "identifier": identifier,
                    "filetype": file_type,
                    "fileName": filename,
                },
            )
            fetch_data = fetch_resp.json()
            results["fetch_result"] = fetch_data

        # Step 2c: Translate content
        async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
            translate_resp = await client.post(
                TRANSLATE_API,
                headers={"x-api-key": AI_API_KEY},
                json={
                    "identifier": identifier,
                    "filename": filename,
                    "toLanguage": to_language,
                },
            )
            translate_data = translate_resp.json()
            results["translate_result"] = translate_data

        results["filename"] = filename
        return results

    except Exception as e:
        traceback.print_exc()
        results["status"] = "error"
        results["error"] = str(e)
        results["filename"] = body.filename or f"{identifier}.html"
        return results


@router.post("/step3-summarize")
async def step3_summarize(body: StepRequest):
    """Step 3: Summarization using AI."""
    settings = get_settings()
    identifier = body.identifier or generate_identifier(body.url)
    filename = body.filename or f"{identifier}.html"
    llm_id = settings.get("llm_id", "anthropic.claude-3-7-sonnet-20250219-v1:0")

    try:
        async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
            resp = await client.post(
                AI_RESPONSE_API,
                headers={"x-api-key": AI_API_KEY},
                json={
                    "filename": filename,
                    "prompt": SUMMARIZATION_PROMPT,
                    "llm_id": llm_id,
                    "test": False,
                    "identifier": identifier,
                },
            )
            data = resp.json()

        return {
            "step": 3,
            "status": "completed",
            "identifier": identifier,
            "filename": filename,
            "summary": data,
        }
    except Exception as e:
        traceback.print_exc()
        return {
            "step": 3,
            "status": "error",
            "identifier": identifier,
            "filename": filename,
            "error": str(e),
        }


@router.post("/step4-applicability")
async def step4_applicability(body: StepRequest):
    """Step 4: Applicability Assessment using AI."""
    settings = get_settings()
    identifier = body.identifier or generate_identifier(body.url)
    filename = body.filename or f"{identifier}.html"
    llm_id = settings.get("llm_id", "anthropic.claude-3-7-sonnet-20250219-v1:0")

    try:
        async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
            resp = await client.post(
                AI_RESPONSE_API,
                headers={"x-api-key": AI_API_KEY},
                json={
                    "filename": filename,
                    "prompt": APPLICABILITY_PROMPT,
                    "llm_id": llm_id,
                    "test": False,
                    "identifier": identifier,
                },
            )
            data = resp.json()

        return {
            "step": 4,
            "status": "completed",
            "identifier": identifier,
            "filename": filename,
            "applicability": data,
        }
    except Exception as e:
        traceback.print_exc()
        return {
            "step": 4,
            "status": "error",
            "identifier": identifier,
            "filename": filename,
            "error": str(e),
        }


@router.post("/step5-materiality")
async def step5_materiality(body: StepRequest):
    """Step 5: Materiality & Impact Assessment using AI."""
    settings = get_settings()
    identifier = body.identifier or generate_identifier(body.url)
    filename = body.filename or f"{identifier}.html"
    llm_id = settings.get("llm_id", "anthropic.claude-3-7-sonnet-20250219-v1:0")

    try:
        async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
            resp = await client.post(
                AI_RESPONSE_API,
                headers={"x-api-key": AI_API_KEY},
                json={
                    "filename": filename,
                    "prompt": MATERIALITY_PROMPT,
                    "llm_id": llm_id,
                    "test": False,
                    "identifier": identifier,
                },
            )
            data = resp.json()

        # Save the full result
        save_scrape_result(identifier, {
            "url": body.url,
            "identifier": identifier,
            "filename": filename,
            "materiality": data,
        })

        return {
            "step": 5,
            "status": "completed",
            "identifier": identifier,
            "filename": filename,
            "materiality": data,
        }
    except Exception as e:
        traceback.print_exc()
        return {
            "step": 5,
            "status": "error",
            "identifier": identifier,
            "filename": filename,
            "error": str(e),
        }


@router.get("/result/{identifier}")
async def get_result(identifier: str):
    """Get stored scrape result by identifier."""
    result = get_scrape_result(identifier)
    if not result:
        raise HTTPException(status_code=404, detail="Result not found")
    return result
