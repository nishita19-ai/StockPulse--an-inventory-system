from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.models.product import Product
from app.models.customer import Customer
from app.models.order import Order, OrderStatus
from app.models.inventory import Inventory

router = APIRouter(prefix="/dashboard", tags=["dashboard"])

def make_response(data, message="Success", success=True):
    return {"success": success, "message": message, "data": data}

@router.get("/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    try:
        total_products = db.query(func.count(Product.id)).scalar() or 0
        total_customers = db.query(func.count(Customer.id)).scalar() or 0
        total_orders = db.query(func.count(Order.id)).scalar() or 0
        
        # Calculate revenue as sum of total_amount for non-cancelled orders
        total_revenue = db.query(func.sum(Order.total_amount)).filter(Order.status != OrderStatus.cancelled).scalar() or 0.00
        
        # Count items with stock <= threshold
        low_stock_count = db.query(func.count(Inventory.id)).filter(Inventory.quantity <= Inventory.low_stock_threshold).scalar() or 0
        
        # Fetch 5 recent orders
        recent_orders_db = db.query(Order).order_by(Order.created_at.desc()).limit(5).all()
        recent_orders = []
        for o in recent_orders_db:
            recent_orders.append({
                "id": o.id,
                "customer_name": o.customer.name if o.customer else "Unknown",
                "status": o.status,
                "total_amount": o.total_amount,
                "created_at": o.created_at
            })

        data = {
            "total_products": total_products,
            "total_customers": total_customers,
            "total_orders": total_orders,
            "total_revenue": total_revenue,
            "low_stock_count": low_stock_count,
            "recent_orders": recent_orders
        }
        return make_response(data)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch dashboard stats: {str(e)}"
        )
