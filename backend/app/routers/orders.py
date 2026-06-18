from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID
from typing import List

from app.core.database import get_db
from app.models.order import Order, OrderStatus
from app.services.order_service import OrderService, InsufficientStockException
from app.schemas.order import OrderCreate, OrderStatusUpdate

router = APIRouter(prefix="/orders", tags=["orders"])

def make_response(data, message="Success", success=True):
    return {"success": success, "message": message, "data": data}

def serialize_order(order: Order):
    items = []
    for item in order.items:
        items.append({
            "id": item.id,
            "product_id": item.product_id,
            "product_name": item.product.name,
            "product_sku": item.product.sku,
            "quantity": item.quantity,
            "unit_price": item.unit_price
        })
    return {
        "id": order.id,
        "customer_id": order.customer_id,
        "customer_name": order.customer.name if order.customer else "Unknown",
        "customer_email": order.customer.email if order.customer else "Unknown",
        "status": order.status,
        "total_amount": order.total_amount,
        "notes": order.notes,
        "created_at": order.created_at,
        "updated_at": order.updated_at,
        "items": items
    }

@router.get("")
def list_orders(db: Session = Depends(get_db)):
    try:
        orders = db.query(Order).order_by(Order.created_at.desc()).all()
        data = [serialize_order(o) for o in orders]
        return make_response(data)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to list orders: {str(e)}"
        )

@router.post("", status_code=status.HTTP_201_CREATED)
def create_order(payload: OrderCreate, db: Session = Depends(get_db)):
    try:
        items_list = [{"product_id": str(item.product_id), "quantity": item.quantity} for item in payload.items]
        order = OrderService.create_order(db, str(payload.customer_id), items_list, payload.notes)
        return make_response(serialize_order(order), "Order created successfully")
    except InsufficientStockException as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create order: {str(e)}"
        )

@router.get("/{id}")
def get_order(id: UUID, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order with ID {id} not found"
        )
    return make_response(serialize_order(order))

@router.patch("/{id}/status")
def update_status(id: UUID, payload: OrderStatusUpdate, db: Session = Depends(get_db)):
    try:
        order = OrderService.update_order_status(db, str(id), payload.status)
        return make_response(serialize_order(order), f"Order status updated to {payload.status.value}")
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update order status: {str(e)}"
        )

@router.delete("/{id}")
def cancel_order(id: UUID, db: Session = Depends(get_db)):
    try:
        # Cancel the order and restore stock levels
        order = OrderService.update_order_status(db, str(id), OrderStatus.cancelled)
        return make_response(serialize_order(order), "Order cancelled successfully and stock levels restored")
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to cancel order: {str(e)}"
        )
