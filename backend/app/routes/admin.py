from fastapi import APIRouter
from pydantic import BaseModel
from app.database import (
    get_settings,
    update_settings,
    get_restricted_urls,
    add_restricted_url,
    remove_restricted_url,
)

router = APIRouter()


class SettingsUpdate(BaseModel):
    max_level: int | None = None
    user_agent: str | None = None
    llm_id: str | None = None
    crawl_delay: int | None = None
    to_language: str | None = None
    file_type: str | None = None


class RestrictedUrlAction(BaseModel):
    url: str


@router.get("/settings")
async def read_settings():
    return get_settings()


@router.put("/settings")
async def write_settings(body: SettingsUpdate):
    data = {k: v for k, v in body.model_dump().items() if v is not None}
    return update_settings(data)


@router.get("/restricted-urls")
async def read_restricted_urls():
    return get_restricted_urls()


@router.post("/restricted-urls")
async def create_restricted_url(body: RestrictedUrlAction):
    return add_restricted_url(body.url)


@router.delete("/restricted-urls")
async def delete_restricted_url(body: RestrictedUrlAction):
    return remove_restricted_url(body.url)
