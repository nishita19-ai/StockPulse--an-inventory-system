import pytest
import uuid
from app.models.order import OrderStatus

@pytest.fixture
def setup_data(client):
    # Create a customer
    cust_res = client.post("/api/customers", json={
        "name": "John Doe",
        "email": "john@example.com"
    }).json()["data"]
    
    # Create products
    prod1 = client.post("/api/products", json={
        "name": "Widget A",
        "sku": "WID-A",
        "price": 10.00,
        "initial_quantity": 20,
        "low_stock_threshold": 5
    }).json()["data"]
    
    prod2 = client.post("/api/products", json={
        "name": "Widget B",
        "sku": "WID-B",
        "price": 25.00,
        "initial_quantity": 10,
        "low_stock_threshold": 2
    }).json()["data"]
    
    return {
        "customer_id": cust_res["id"],
        "product_1_id": prod1["id"],
        "product_2_id": prod2["id"]
    }

def test_create_order_success(client, setup_data):
    payload = {
        "customer_id": setup_data["customer_id"],
        "items": [
            {"product_id": setup_data["product_1_id"], "quantity": 5},
            {"product_id": setup_data["product_2_id"], "quantity": 2}
        ],
        "notes": "Deliver fast"
    }
    
    response = client.post("/api/orders", json=payload)
    assert response.status_code == 201
    order = response.json()["data"]
    assert order["status"] == OrderStatus.pending.value
    assert float(order["total_amount"]) == (10.00 * 5) + (25.00 * 2)
    assert order["notes"] == "Deliver fast"
    
    # Verify stock deducted
    p1 = client.get(f"/api/products/{setup_data['product_1_id']}").json()["data"]
    p2 = client.get(f"/api/products/{setup_data['product_2_id']}").json()["data"]
    assert p1["quantity"] == 15
    assert p2["quantity"] == 8

def test_create_order_insufficient_stock(client, setup_data):
    # Attempting to order 25 of product 1 (only 20 available)
    payload = {
        "customer_id": setup_data["customer_id"],
        "items": [
            {"product_id": setup_data["product_1_id"], "quantity": 25},
            {"product_id": setup_data["product_2_id"], "quantity": 1}
        ]
    }
    
    response = client.post("/api/orders", json=payload)
    assert response.status_code == 400
    assert "Insufficient stock" in response.json()["message"]
    
    # Check that transaction rolled back and no stock was deducted for ANY product
    p1 = client.get(f"/api/products/{setup_data['product_1_id']}").json()["data"]
    p2 = client.get(f"/api/products/{setup_data['product_2_id']}").json()["data"]
    assert p1["quantity"] == 20
    assert p2["quantity"] == 10

def test_cancel_order_restores_stock(client, setup_data):
    # Place order
    payload = {
        "customer_id": setup_data["customer_id"],
        "items": [
            {"product_id": setup_data["product_1_id"], "quantity": 5}
        ]
    }
    order = client.post("/api/orders", json=payload).json()["data"]
    order_id = order["id"]
    
    # Stock should be 15
    p1 = client.get(f"/api/products/{setup_data['product_1_id']}").json()["data"]
    assert p1["quantity"] == 15
    
    # Cancel order
    cancel_res = client.patch(f"/api/orders/{order_id}/status", json={"status": "cancelled"})
    assert cancel_res.status_code == 200
    assert cancel_res.json()["data"]["status"] == OrderStatus.cancelled.value
    
    # Stock should be restored back to 20
    p1_restored = client.get(f"/api/products/{setup_data['product_1_id']}").json()["data"]
    assert p1_restored["quantity"] == 20

def test_get_order_details(client, setup_data):
    payload = {
        "customer_id": setup_data["customer_id"],
        "items": [
            {"product_id": setup_data["product_1_id"], "quantity": 1}
        ]
    }
    order_id = client.post("/api/orders", json=payload).json()["data"]["id"]
    
    response = client.get(f"/api/orders/{order_id}")
    assert response.status_code == 200
    data = response.json()["data"]
    assert data["customer_name"] == "John Doe"
    assert len(data["items"]) == 1
    assert data["items"][0]["product_name"] == "Widget A"
    
    # Non-existent
    response_404 = client.get(f"/api/orders/{uuid.uuid4()}")
    assert response_404.status_code == 404
