from app.schemas.product import ProductCreate, ProductUpdate, ProductResponse
from app.schemas.inventory import InventoryResponse, InventoryAdjust
from app.schemas.customer import CustomerCreate, CustomerUpdate, CustomerResponse, CustomerDetailResponse
from app.schemas.order import OrderCreate, OrderStatusUpdate, OrderResponse, OrderItemResponse
from app.schemas.dashboard import DashboardStatsResponse, DashboardRecentOrder

__all__ = [
    "ProductCreate", "ProductUpdate", "ProductResponse",
    "InventoryResponse", "InventoryAdjust",
    "CustomerCreate", "CustomerUpdate", "CustomerResponse", "CustomerDetailResponse",
    "OrderCreate", "OrderStatusUpdate", "OrderResponse", "OrderItemResponse",
    "DashboardStatsResponse", "DashboardRecentOrder"
]
