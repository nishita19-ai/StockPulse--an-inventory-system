from pydantic import BaseModel, EmailStr, Field
from uuid import UUID
from datetime import datetime
from typing import Optional, List
from decimal import Decimal

class CustomerBase(BaseModel):
    name: str = Field(..., min_length=1)
    email: EmailStr
    phone: Optional[str] = None
    address: Optional[str] = None

class CustomerCreate(CustomerBase):
    pass

class CustomerUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1)
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None

class CustomerOrderHistory(BaseModel):
    id: UUID
    status: str
    total_amount: Decimal
    created_at: datetime

    class Config:
        from_attributes = True

class CustomerResponse(CustomerBase):
    id: UUID
    created_at: datetime
    total_orders: int = 0

    class Config:
        from_attributes = True

class CustomerDetailResponse(CustomerResponse):
    orders: List[CustomerOrderHistory] = []

    class Config:
        from_attributes = True
