from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID

from app.core.database import get_db
from app.models.inventory import Inventory
from app.models.product import Product
from app.services.inventory_service import InventoryService
from app.schemas.inventory import InventoryAdjust

router = APIRouter(prefix="/inventory", tags=["inventory"])

def make_response(data, message="Success", success=True):
    return {"success": success, "message": message, "data": data}

@router.get("")
def list_inventory(db: Session = Depends(get_db)):
    try:
        # Fetch inventory join product
        results = db.query(Inventory).join(Product, Inventory.product_id == Product.id).all()
        data = []
        for inv in results:
            data.append({
                "id": inv.id,
                "product_id": inv.product_id,
                "product_name": inv.product.name,
                "product_sku": inv.product.sku,
                "product_price": inv.product.price,
                "quantity": inv.quantity,
                "low_stock_threshold": inv.low_stock_threshold,
                "is_low_stock": inv.quantity <= inv.low_stock_threshold,
                "last_updated": inv.last_updated
            })
        return make_response(data)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch inventory: {str(e)}"
        )

@router.patch("/{product_id}")
def adjust_inventory(product_id: UUID, payload: InventoryAdjust, db: Session = Depends(get_db)):
    try:
        inventory = InventoryService.adjust_stock(db, str(product_id), payload.quantity)
        data = {
            "id": inventory.id,
            "product_id": inventory.product_id,
            "quantity": inventory.quantity,
            "low_stock_threshold": inventory.low_stock_threshold,
            "is_low_stock": inventory.quantity <= inventory.low_stock_threshold,
            "last_updated": inventory.last_updated
        }
        return make_response(data, "Inventory adjusted successfully")
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to adjust inventory: {str(e)}"
        )

@router.get("/low-stock")
def list_low_stock(db: Session = Depends(get_db)):
    try:
        low_stock_products = InventoryService.get_low_stock_products(db)
        data = []
        for p in low_stock_products:
            qty = p.inventory.quantity if p.inventory else 0
            threshold = p.inventory.low_stock_threshold if p.inventory else 10
            data.append({
                "id": p.id,
                "name": p.name,
                "sku": p.sku,
                "description": p.description,
                "price": p.price,
                "category": p.category,
                "quantity": qty,
                "low_stock_threshold": threshold,
                "is_low_stock": True,
                "created_at": p.created_at,
                "updated_at": p.updated_at
            })
        return make_response(data)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to list low stock products: {str(e)}"
        )
