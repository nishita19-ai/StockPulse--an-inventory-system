from pydantic import BaseModel
from uuid import UUID
from datetime import datetime
from typing import List, Optional
from decimal import Decimal
from app.models.order import OrderStatus

class DashboardRecentOrder(BaseModel):
    id: UUID
    customer_name: str
    status: OrderStatus
    total_amount: Decimal
    created_at: datetime

    class Config:
        from_attributes = True

class DashboardStatsResponse(BaseModel):
    total_products: int
    total_customers: int
    total_orders: int
    total_revenue: Decimal
    low_stock_count: int
    recent_orders: List[DashboardRecentOrder]
