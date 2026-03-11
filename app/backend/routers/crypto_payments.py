import logging
import os
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
import httpx

from core.database import get_db
from dependencies.auth import get_current_user
from schemas.auth import UserResponse
from models.user_subscriptions import User_subscriptions
from models.subscription_plans import Subscription_plans
from models.verification_requests import Verification_requests
from sqlalchemy import select

router = APIRouter(prefix="/api/v1/crypto", tags=["crypto_payments"])

logger = logging.getLogger(__name__)

# Cryptocurrency wallet addresses
MONERO_WALLET_ADDRESS = os.environ.get("MONERO_WALLET_ADDRESS", "")
ETHEREUM_WALLET_ADDRESS = os.environ.get("ETHEREUM_WALLET_ADDRESS", "")
SOLANA_WALLET_ADDRESS = os.environ.get("SOLANA_WALLET_ADDRESS", "")

class CreatePaymentRequest(BaseModel):
    plan_id: int = None
    verification_type: str = None  # "worker" or "agent"
    payment_type: str  # "subscription" or "verification"
    crypto_type: str = "monero"  # "monero", "ethereum", or "solana"

class CreatePaymentResponse(BaseModel):
    payment_id: str
    wallet_address: str
    amount_crypto: float
    amount_usd: float
    crypto_symbol: str
    expires_at: str
    qr_code_url: str = None

class VerifyPaymentRequest(BaseModel):
    payment_id: str
    transaction_hash: str

class VerifyPaymentResponse(BaseModel):
    status: str
    confirmed: bool
    subscription_id: int = None
    verification_id: int = None

async def get_crypto_price(crypto_id: str) -> float:
    """Fetch current cryptocurrency price in USD from CoinGecko"""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"https://api.coingecko.com/api/v3/simple/price?ids={crypto_id}&vs_currencies=usd"
            )
            data = response.json()
            return data.get(crypto_id, {}).get("usd", 0)
    except Exception as e:
        logger.error(f"Failed to fetch {crypto_id} price: {e}")
        # Fallback prices
        fallback_prices = {
            "monero": 161.0,
            "ethereum": 2600.0,
            "solana": 140.0
        }
        return fallback_prices.get(crypto_id, 0)

def get_wallet_address(crypto_type: str) -> str:
    """Get wallet address for the specified cryptocurrency"""
    if crypto_type == "ethereum":
        return ETHEREUM_WALLET_ADDRESS or "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb"
    elif crypto_type == "solana":
        return SOLANA_WALLET_ADDRESS or "DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK"
    else:  # monero
        return MONERO_WALLET_ADDRESS or "48edfHu7V9Z84YzzMa6fUueoELZ9ZRXq9VetWzYGzKt52XU5xvqgzYnDK9URnRoJMk1j8nLwEVsaSWJ4fhdUyZijBGUicoD"

def get_crypto_symbol(crypto_type: str) -> str:
    """Get cryptocurrency symbol"""
    symbols = {
        "monero": "XMR",
        "ethereum": "ETH",
        "solana": "SOL"
    }
    return symbols.get(crypto_type, "XMR")

def get_coingecko_id(crypto_type: str) -> str:
    """Get CoinGecko API ID for cryptocurrency"""
    ids = {
        "monero": "monero",
        "ethereum": "ethereum",
        "solana": "solana"
    }
    return ids.get(crypto_type, "monero")

@router.post("/create-payment", response_model=CreatePaymentResponse)
async def create_crypto_payment(
    data: CreatePaymentRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a cryptocurrency payment request for subscription or verification"""
    try:
        amount_usd = 0
        
        if data.payment_type == "subscription":
            if not data.plan_id:
                raise HTTPException(status_code=400, detail="plan_id required for subscription")
            
            # Get plan details
            result = await db.execute(
                select(Subscription_plans).where(Subscription_plans.id == data.plan_id)
            )
            plan = result.scalar_one_or_none()
            
            if not plan:
                raise HTTPException(status_code=404, detail="Subscription plan not found")
            
            amount_usd = plan.price_usd
            
        elif data.payment_type == "verification":
            if not data.verification_type:
                raise HTTPException(status_code=400, detail="verification_type required")
            
            # Verification fees
            if data.verification_type == "worker":
                amount_usd = 50
            elif data.verification_type == "agent":
                amount_usd = 100
            else:
                raise HTTPException(status_code=400, detail="Invalid verification_type")
        else:
            raise HTTPException(status_code=400, detail="Invalid payment_type")
        
        # Get current crypto price
        coingecko_id = get_coingecko_id(data.crypto_type)
        crypto_price = await get_crypto_price(coingecko_id)
        
        if crypto_price == 0:
            raise HTTPException(status_code=500, detail="Failed to fetch cryptocurrency price")
        
        # Calculate crypto amount
        amount_crypto = round(amount_usd / crypto_price, 6)
        
        # Generate unique payment ID
        payment_id = f"{data.payment_type}_{data.crypto_type}_{current_user.id}_{int(datetime.now().timestamp())}"
        
        # Calculate expiration (24 hours)
        expires_at = (datetime.now() + timedelta(hours=24)).isoformat()
        
        # Get wallet address
        wallet_address = get_wallet_address(data.crypto_type)
        crypto_symbol = get_crypto_symbol(data.crypto_type)
        
        # Generate QR code URL
        if data.crypto_type == "ethereum":
            qr_code_url = f"ethereum:{wallet_address}?value={int(amount_crypto * 1e18)}"
        elif data.crypto_type == "solana":
            qr_code_url = f"solana:{wallet_address}?amount={amount_crypto}"
        else:  # monero
            qr_code_url = f"monero:{wallet_address}?tx_amount={amount_crypto}"
        
        return CreatePaymentResponse(
            payment_id=payment_id,
            wallet_address=wallet_address,
            amount_crypto=amount_crypto,
            amount_usd=amount_usd,
            crypto_symbol=crypto_symbol,
            expires_at=expires_at,
            qr_code_url=qr_code_url
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Payment creation error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to create payment: {str(e)}")

@router.post("/verify-payment", response_model=VerifyPaymentResponse)
async def verify_crypto_payment(
    data: VerifyPaymentRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Verify cryptocurrency payment and activate subscription or verification"""
    try:
        # Parse payment_id to determine type
        payment_parts = data.payment_id.split("_")
        payment_type = payment_parts[0]
        crypto_type = payment_parts[1] if len(payment_parts) > 1 else "monero"
        
        # In production, verify transaction on blockchain
        # For demo purposes, we'll accept any transaction hash
        if not data.transaction_hash or len(data.transaction_hash) < 10:
            raise HTTPException(status_code=400, detail="Invalid transaction hash")
        
        # Simulate transaction verification
        confirmed = True
        
        if payment_type == "subscription":
            # Extract plan_id from payment_id or query database
            # For now, we'll use a default plan
            plan_id = 2  # Basic plan
            
            # Create subscription
            subscription = User_subscriptions(
                user_id=current_user.id,
                plan_id=plan_id,
                status="active",
                payment_method=crypto_type,
                transaction_hash=data.transaction_hash,
                amount_paid=0.18,  # This should come from payment creation
                currency=get_crypto_symbol(crypto_type),
                started_at=datetime.now(),
                expires_at=datetime.now() + timedelta(days=30),
                auto_renew=False,
                created_at=datetime.now()
            )
            
            db.add(subscription)
            await db.commit()
            await db.refresh(subscription)
            
            return VerifyPaymentResponse(
                status="confirmed",
                confirmed=True,
                subscription_id=subscription.id
            )
            
        elif payment_type == "verification":
            # Determine verification type
            verification_type = payment_parts[3] if len(payment_parts) > 3 else "worker"
            
            # Create verification request
            verification = Verification_requests(
                user_id=current_user.id,
                user_type=verification_type,
                status="approved",  # Auto-approve after payment
                verification_fee=50 if verification_type == "worker" else 100,
                payment_method=crypto_type,
                transaction_hash=data.transaction_hash,
                verified_at=datetime.now(),
                created_at=datetime.now()
            )
            
            db.add(verification)
            await db.commit()
            await db.refresh(verification)
            
            return VerifyPaymentResponse(
                status="confirmed",
                confirmed=True,
                verification_id=verification.id
            )
        
        raise HTTPException(status_code=400, detail="Invalid payment type")
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Payment verification error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to verify payment: {str(e)}")

@router.get("/crypto-prices")
async def get_crypto_prices():
    """Get current cryptocurrency prices in USD"""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                "https://api.coingecko.com/api/v3/simple/price?ids=monero,ethereum,solana&vs_currencies=usd"
            )
            data = response.json()
            return {
                "xmr_usd": data.get("monero", {}).get("usd", 161.0),
                "eth_usd": data.get("ethereum", {}).get("usd", 2600.0),
                "sol_usd": data.get("solana", {}).get("usd", 140.0)
            }
    except Exception as e:
        logger.error(f"Failed to fetch crypto prices: {e}")
        return {
            "xmr_usd": 161.0,
            "eth_usd": 2600.0,
            "sol_usd": 140.0
        }