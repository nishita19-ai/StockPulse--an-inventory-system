from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from typing import List
from uuid import UUID

from app.core.database import get_db
from app.models.product import Product
from app.models.inventory import Inventory
from app.schemas.product import ProductCreate, ProductUpdate

router = APIRouter(prefix="/products", tags=["products"])

def make_response(data, message="Success", success=True):
    return {"success": success, "message": message, "data": data}

@router.get("")
def list_products(db: Session = Depends(get_db)):
    try:
        products = db.query(Product).all()
        data = []
        for p in products:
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
                "is_low_stock": qty <= threshold,
                "created_at": p.created_at,
                "updated_at": p.updated_at
            })
        return make_response(data)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while listing products: {str(e)}"
        )

@router.post("", status_code=status.HTTP_201_CREATED)
def create_product(payload: ProductCreate, db: Session = Depends(get_db)):
    try:
        # Wrap product + inventory creation in a transaction
        product = Product(
            name=payload.name,
            sku=payload.sku,
            description=payload.description,
            price=payload.price,
            category=payload.category
        )
        db.add(product)
        db.flush()  # to obtain product.id

        inventory = Inventory(
            product_id=product.id,
            quantity=payload.initial_quantity,
            low_stock_threshold=payload.low_stock_threshold
        )
        db.add(inventory)
        db.commit()
        db.refresh(product)

        data = {
            "id": product.id,
            "name": product.name,
            "sku": product.sku,
            "description": product.description,
            "price": product.price,
            "category": product.category,
            "quantity": inventory.quantity,
            "low_stock_threshold": inventory.low_stock_threshold,
            "is_low_stock": inventory.quantity <= inventory.low_stock_threshold,
            "created_at": product.created_at,
            "updated_at": product.updated_at
        }
        return make_response(data, "Product created successfully")
    except IntegrityError as e:
        db.rollback()
        # SKU violation
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"A product with SKU '{payload.sku}' already exists"
        )
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create product: {str(e)}"
        )

@router.get("/{id}")
def get_product(id: UUID, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with ID {id} not found"
        )
    
    qty = product.inventory.quantity if product.inventory else 0
    threshold = product.inventory.low_stock_threshold if product.inventory else 10
    
    data = {
        "id": product.id,
        "name": product.name,
        "sku": product.sku,
        "description": product.description,
        "price": product.price,
        "category": product.category,
        "quantity": qty,
        "low_stock_threshold": threshold,
        "is_low_stock": qty <= threshold,
        "created_at": product.created_at,
        "updated_at": product.updated_at
    }
    return make_response(data)

@router.put("/{id}")
def update_product(id: UUID, payload: ProductUpdate, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with ID {id} not found"
        )

    try:
        update_data = payload.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(product, key, value)
        
        db.commit()
        db.refresh(product)

        qty = product.inventory.quantity if product.inventory else 0
        threshold = product.inventory.low_stock_threshold if product.inventory else 10
        
        data = {
            "id": product.id,
            "name": product.name,
            "sku": product.sku,
            "description": product.description,
            "price": product.price,
            "category": product.category,
            "quantity": qty,
            "low_stock_threshold": threshold,
            "is_low_stock": qty <= threshold,
            "created_at": product.created_at,
            "updated_at": product.updated_at
        }
        return make_response(data, "Product updated successfully")
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"A product with SKU '{payload.sku}' already exists"
        )
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update product: {str(e)}"
        )

@router.delete("/{id}")
def delete_product(id: UUID, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with ID {id} not found"
        )
    try:
        db.delete(product)
        db.commit()
        return make_response(None, "Product deleted successfully")
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete product: {str(e)}"
        )
