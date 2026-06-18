from pydantic import BaseModel, Field
from uuid import UUID
from datetime import datetime
from typing import Optional
from app.schemas.product import ProductResponse

class InventoryBase(BaseModel):
    product_id: UUID
    quantity: int = Field(..., ge=0)
    low_stock_threshold: int = Field(default=10, ge=0)

class InventoryAdjust(BaseModel):
    quantity: int = Field(..., ge=0)

class InventoryResponse(InventoryBase):
    id: UUID
    last_updated: datetime
    is_low_stock: bool
    product_name: str
    product_sku: str
    product_price: float

    class Config:
        from_attributes = True
