import logging
from fastapi import APIRouter
import httpx

router = APIRouter(prefix="/api/v1/currency", tags=["currency"])
logger = logging.getLogger(__name__)

@router.get("/exchange-rates")
async def get_exchange_rates():
    """Get current exchange rates for USD, GBP, and EUR"""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                "https://api.exchangerate-api.com/v4/latest/USD"
            )
            data = response.json()
            return {
                "usd_to_gbp": data.get("rates", {}).get("GBP", 0.79),
                "usd_to_eur": data.get("rates", {}).get("EUR", 0.92),
                "gbp_to_usd": 1 / data.get("rates", {}).get("GBP", 0.79),
                "eur_to_usd": 1 / data.get("rates", {}).get("EUR", 0.92),
            }
    except Exception as e:
        logger.error(f"Failed to fetch exchange rates: {e}")
        return {
            "usd_to_gbp": 0.79,
            "usd_to_eur": 0.92,
            "gbp_to_usd": 1.27,
            "eur_to_usd": 1.09,
        }