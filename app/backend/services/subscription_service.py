import logging
from datetime import datetime
from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from models.user_subscriptions import User_subscriptions
from models.subscription_plans import Subscription_plans

logger = logging.getLogger(__name__)


class SubscriptionService:
    """Service for subscription management and feature gating"""
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def get_user_subscription(self, user_id: str) -> Optional[dict]:
        """Get user's current active subscription with plan details"""
        try:
            result = await self.db.execute(
                select(User_subscriptions, Subscription_plans)
                .join(Subscription_plans, User_subscriptions.plan_id == Subscription_plans.id)
                .where(
                    User_subscriptions.user_id == user_id,
                    User_subscriptions.status == "active",
                    User_subscriptions.expires_at > datetime.now()
                )
                .order_by(User_subscriptions.created_at.desc())
            )
            row = result.first()
            
            if not row:
                # Return free plan as default
                free_plan = await self.db.execute(
                    select(Subscription_plans).where(Subscription_plans.name == "Free")
                )
                plan = free_plan.scalar_one_or_none()
                if plan:
                    return {
                        "subscription_id": None,
                        "plan_id": plan.id,
                        "plan_name": plan.name,
                        "max_projects": plan.max_projects,
                        "max_applications": plan.max_applications,
                        "priority_listing": plan.priority_listing,
                        "advanced_analytics": plan.advanced_analytics,
                        "api_access": plan.api_access,
                        "support_level": plan.support_level,
                        "status": "free",
                        "expires_at": None
                    }
                return None
            
            subscription, plan = row
            return {
                "subscription_id": subscription.id,
                "plan_id": plan.id,
                "plan_name": plan.name,
                "max_projects": plan.max_projects,
                "max_applications": plan.max_applications,
                "priority_listing": plan.priority_listing,
                "advanced_analytics": plan.advanced_analytics,
                "api_access": plan.api_access,
                "support_level": plan.support_level,
                "status": subscription.status,
                "expires_at": subscription.expires_at.isoformat() if subscription.expires_at else None
            }
        except Exception as e:
            logger.error(f"Error getting user subscription: {e}")
            return None
    
    async def check_feature_access(self, user_id: str, feature: str) -> bool:
        """Check if user has access to a specific feature"""
        subscription = await self.get_user_subscription(user_id)
        if not subscription:
            return False
        
        feature_map = {
            "priority_listing": subscription.get("priority_listing", False),
            "advanced_analytics": subscription.get("advanced_analytics", False),
            "api_access": subscription.get("api_access", False),
        }
        
        return feature_map.get(feature, False)
    
    async def check_project_limit(self, user_id: str, current_count: int) -> bool:
        """Check if user can create more projects"""
        subscription = await self.get_user_subscription(user_id)
        if not subscription:
            return False
        
        max_projects = subscription.get("max_projects", 2)
        if max_projects == -1:  # Unlimited
            return True
        
        return current_count < max_projects
    
    async def check_application_limit(self, user_id: str, current_count: int) -> bool:
        """Check if user can submit more applications"""
        subscription = await self.get_user_subscription(user_id)
        if not subscription:
            return False
        
        max_applications = subscription.get("max_applications", 5)
        if max_applications == -1:  # Unlimited
            return True
        
        return current_count < max_applications
    
    async def get_verification_status(self, user_id: str) -> dict:
        """Get user's verification status"""
        try:
            from models.verification_requests import Verification_requests
            
            result = await self.db.execute(
                select(Verification_requests)
                .where(Verification_requests.user_id == user_id)
                .order_by(Verification_requests.created_at.desc())
            )
            verification = result.scalar_one_or_none()
            
            if not verification:
                return {
                    "is_verified": False,
                    "status": "none",
                    "user_type": None
                }
            
            return {
                "is_verified": verification.status == "approved",
                "status": verification.status,
                "user_type": verification.user_type,
                "verified_at": verification.verified_at.isoformat() if verification.verified_at else None
            }
        except Exception as e:
            logger.error(f"Error getting verification status: {e}")
            return {"is_verified": False, "status": "error", "user_type": None}