import os
import sys

# add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.core.database import SessionLocal, engine, Base
from app.models.product import Product
from app.models.inventory import Inventory
from app.models.customer import Customer
from app.models.order import Order, OrderStatus
from app.models.order_item import OrderItem
from app.services.order_service import OrderService

def seed_db():
    print("Starting database seeding...")
    db = SessionLocal()
    try:
        # Clear existing data in reverse dependency order
        print("Clearing existing data...")
        db.query(OrderItem).delete()
        db.query(Order).delete()
        db.query(Customer).delete()
        db.query(Inventory).delete()
        db.query(Product).delete()
        db.commit()

        print("Seeding products and initial inventory...")
        # 1. Products
        p1 = Product(name="High Performance Laptop", sku="LAP-HP-001", description="15-inch screen, 16GB RAM, 512GB SSD", price=1299.99, category="Electronics")
        p2 = Product(name="Mechanical Keyboard", sku="KEY-MECH-02", description="RGB backlit clicky switches", price=89.99, category="Peripherals")
        p3 = Product(name="Wireless Mouse", sku="MOU-WIRE-03", description="Ergonomic optical mouse", price=49.99, category="Peripherals")
        p4 = Product(name="USB-C Hub", sku="HUB-USBC-04", description="8-in-1 multi-port adapter", price=29.99, category="Accessories")
        p5 = Product(name="Noise Cancelling Headphones", sku="AUD-NCH-05", description="Over-ear active noise cancelling headphones", price=199.99, category="Audio")
        
        db.add_all([p1, p2, p3, p4, p5])
        db.flush() # get product IDs

        # 2. Inventories
        inv1 = Inventory(product_id=p1.id, quantity=25, low_stock_threshold=5)
        inv2 = Inventory(product_id=p2.id, quantity=3, low_stock_threshold=5)          # Low stock!
        inv3 = Inventory(product_id=p3.id, quantity=0, low_stock_threshold=5)          # Out of stock!
        inv4 = Inventory(product_id=p4.id, quantity=50, low_stock_threshold=10)
        inv5 = Inventory(product_id=p5.id, quantity=12, low_stock_threshold=8)
        
        db.add_all([inv1, inv2, inv3, inv4, inv5])
        db.commit()

        print("Seeding customers...")
        # 3. Customers
        c1 = Customer(name="Aarav Sharma", email="aarav@example.com", phone="9876543210", address="123 Metro Plaza, Connaught Place, New Delhi, Delhi")
        c2 = Customer(name="Rohan Verma", email="rohan@example.com", phone="8765432109", address="456 Residency Rd, Indiranagar, Bengaluru, Karnataka")
        c3 = Customer(name="Priya Patel", email="priya@example.com", phone="7654321098", address="789 Ring Road, Sector 5, Salt Lake, Kolkata, West Bengal")
        
        db.add_all([c1, c2, c3])
        db.commit()

        print("Seeding orders...")
        # 4. Orders using OrderService to handle transactions & stock reduction
        # Order 1: Alice buys Laptop x1, USB-C Hub x2 (Status: confirmed)
        order1_items = [
            {"product_id": str(p1.id), "quantity": 1},
            {"product_id": str(p4.id), "quantity": 2}
        ]
        o1 = OrderService.create_order(db, str(c1.id), order1_items, notes="Please deliver between 9 AM and 5 PM")
        # Change status to confirmed
        OrderService.update_order_status(db, str(o1.id), OrderStatus.confirmed)

        # Order 2: Bob buys Mechanical Keyboard x1, Noise Cancelling Headphones x1 (Status: delivered)
        order2_items = [
            {"product_id": str(p2.id), "quantity": 1},
            {"product_id": str(p5.id), "quantity": 1}
        ]
        o2 = OrderService.create_order(db, str(c2.id), order2_items, notes="Leave at front door")
        # Change status to delivered
        OrderService.update_order_status(db, str(o2.id), OrderStatus.delivered)

        print("Seeding completed successfully!")
    except Exception as e:
        db.rollback()
        print(f"Error during seeding: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()
