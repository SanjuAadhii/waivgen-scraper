import json
import os

# In-memory database for settings and restricted URLs
_db = {
    "settings": {
        "max_level": 2,
        "user_agent": "WaivgenResearchBot/1.0",
        "llm_id": "anthropic.claude-3-7-sonnet-20250219-v1:0",
        "crawl_delay": 1,
        "to_language": "en",
        "file_type": "html",
    },
    "restricted_urls": [
        "facebook.com",
        "twitter.com",
        "x.com",
        "instagram.com",
        "linkedin.com",
        "tiktok.com",
        "youtube.com",
        "reddit.com",
        "amazon.com",
        "google.com",
        "netflix.com",
    ],
    "scrape_results": {},
}


def init_db():
    """Initialize the in-memory database."""
    pass


def get_settings() -> dict:
    return _db["settings"]


def update_settings(settings: dict) -> dict:
    _db["settings"].update(settings)
    return _db["settings"]


def get_restricted_urls() -> list:
    return _db["restricted_urls"]


def add_restricted_url(url: str) -> list:
    domain = url.lower().strip()
    if domain not in _db["restricted_urls"]:
        _db["restricted_urls"].append(domain)
    return _db["restricted_urls"]


def remove_restricted_url(url: str) -> list:
    domain = url.lower().strip()
    if domain in _db["restricted_urls"]:
        _db["restricted_urls"].remove(domain)
    return _db["restricted_urls"]


def is_restricted(url: str) -> bool:
    url_lower = url.lower()
    for restricted in _db["restricted_urls"]:
        if restricted in url_lower:
            return True
    return False


def save_scrape_result(identifier: str, data: dict):
    _db["scrape_results"][identifier] = data


def get_scrape_result(identifier: str) -> dict | None:
    return _db["scrape_results"].get(identifier)
