import uuid
from sqlalchemy.orm import Session
from app.models.order import Order, OrderStatus
from app.models.order_item import OrderItem
from app.models.inventory import Inventory
from app.models.product import Product

class InsufficientStockException(Exception):
    def __init__(self, product_name: str, requested: int, available: int):
        self.product_name = product_name
        self.requested = requested
        self.available = available
        super().__init__(f"Insufficient stock for '{product_name}': requested {requested}, available {available}")

class OrderService:
    @staticmethod
    def create_order(db: Session, customer_id: str, items: list[dict], notes: str = None) -> Order:
        """
        Creates an order inside a transaction.
        Checks stock for all items first, then reduces inventory.
        Rolls back if stock is insufficient or if any error occurs.
        items parameter format: [{"product_id": "...", "quantity": 3}]
        """
        try:
            cust_uuid = uuid.UUID(customer_id) if isinstance(customer_id, str) else customer_id
            # 1. Stock Validation
            product_inventories = []
            total_amount = 0

            for item in items:
                product_id = item["product_id"]
                prod_uuid = uuid.UUID(product_id) if isinstance(product_id, str) else product_id
                req_qty = item["quantity"]

                if req_qty <= 0:
                    raise ValueError("Quantity must be greater than zero")

                # Fetch product and its inventory
                product = db.query(Product).filter(Product.id == prod_uuid).first()
                if not product:
                    raise ValueError(f"Product with ID {product_id} not found")

                inv_query = db.query(Inventory).filter(Inventory.product_id == prod_uuid)
                if db.bind.dialect.name != "sqlite":
                    inv_query = inv_query.with_for_update()
                inventory = inv_query.first()
                if not inventory:
                    raise ValueError(f"Inventory record not found for product {product.name}")

                if inventory.quantity < req_qty:
                    raise InsufficientStockException(
                        product_name=product.name,
                        requested=req_qty,
                        available=inventory.quantity
                    )

                # Keep track of records to update/create
                product_inventories.append((product, inventory, req_qty))
                total_amount += product.price * req_qty

            # 2. Create the Order
            order = Order(
                customer_id=cust_uuid,
                status=OrderStatus.pending,
                total_amount=total_amount,
                notes=notes
            )
            db.add(order)
            db.flush()  # to populate order.id

            # 3. Create OrderItems and Deduct Inventory
            for product, inventory, req_qty in product_inventories:
                order_item = OrderItem(
                    order_id=order.id,
                    product_id=product.id,
                    quantity=req_qty,
                    unit_price=product.price
                )
                db.add(order_item)

                # Deduct stock
                inventory.quantity -= req_qty
                db.add(inventory)

            # Commit transaction atomically
            db.commit()
            db.refresh(order)
            return order

        except Exception as e:
            db.rollback()
            raise e

    @staticmethod
    def update_order_status(db: Session, order_id: str, new_status: OrderStatus) -> Order:
        """
        Updates the order status. If changed to 'cancelled', restores stock.
        Wraps changes in a database transaction.
        """
        try:
            order_uuid = uuid.UUID(order_id) if isinstance(order_id, str) else order_id
            order_query = db.query(Order).filter(Order.id == order_uuid)
            if db.bind.dialect.name != "sqlite":
                order_query = order_query.with_for_update()
            order = order_query.first()
            if not order:
                raise ValueError("Order not found")

            # Check if transitioning to cancelled and status wasn't cancelled already
            if new_status == OrderStatus.cancelled and order.status != OrderStatus.cancelled:
                # Restore stock for each item
                for item in order.items:
                    item_prod_uuid = uuid.UUID(str(item.product_id)) if isinstance(item.product_id, str) else item.product_id
                    inv_query = db.query(Inventory).filter(Inventory.product_id == item_prod_uuid)
                    if db.bind.dialect.name != "sqlite":
                        inv_query = inv_query.with_for_update()
                    inventory = inv_query.first()
                    if inventory:
                        inventory.quantity += item.quantity
                        db.add(inventory)

            order.status = new_status
            db.add(order)
            db.commit()
            db.refresh(order)
            return order

        except Exception as e:
            db.rollback()
            raise e
