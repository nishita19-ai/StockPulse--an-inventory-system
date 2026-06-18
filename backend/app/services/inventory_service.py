import uuid
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.models.inventory import Inventory
from app.models.product import Product

class InventoryService:
    @staticmethod
    def get_inventory_by_product(db: Session, product_id: str):
        prod_uuid = uuid.UUID(product_id) if isinstance(product_id, str) else product_id
        return db.query(Inventory).filter(Inventory.product_id == prod_uuid).first()

    @staticmethod
    def adjust_stock(db: Session, product_id: str, quantity: int) -> Inventory:
        prod_uuid = uuid.UUID(product_id) if isinstance(product_id, str) else product_id
        inventory = db.query(Inventory).filter(Inventory.product_id == prod_uuid).first()
        if not inventory:
            raise ValueError("Inventory record not found for the product")
        
        inventory.quantity = quantity
        db.add(inventory)
        db.commit()
        db.refresh(inventory)
        return inventory

    @staticmethod
    def get_low_stock_products(db: Session):
        # Join Product and Inventory to get low stock products
        return (
            db.query(Product)
            .join(Inventory, Product.id == Inventory.product_id)
            .filter(Inventory.quantity <= Inventory.low_stock_threshold)
            .all()
        )
