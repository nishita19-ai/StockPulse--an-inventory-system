import pytest

def test_dashboard_stats(client):
    # Empty stats initially
    response = client.get("/api/dashboard/stats")
    assert response.status_code == 200
    stats = response.json()["data"]
    assert stats["total_products"] == 0
    assert stats["total_customers"] == 0
    assert stats["total_orders"] == 0
    assert stats["total_revenue"] == 0.0
    assert len(stats["recent_orders"]) == 0
    
    # Create a customer
    cust = client.post("/api/customers", json={"name": "Alice", "email": "alice@example.com"}).json()["data"]
    # Create product
    prod = client.post("/api/products", json={
        "name": "Widget", "sku": "WID-1", "price": 100.00, "initial_quantity": 5, "low_stock_threshold": 10
    }).json()["data"]
    
    # Place order (Revenue: 200)
    client.post("/api/orders", json={
        "customer_id": cust["id"],
        "items": [{"product_id": prod["id"], "quantity": 2}]
    })
    
    response = client.get("/api/dashboard/stats")
    assert response.status_code == 200
    stats = response.json()["data"]
    assert stats["total_products"] == 1
    assert stats["total_customers"] == 1
    assert stats["total_orders"] == 1
    assert float(stats["total_revenue"]) == 200.0
    assert stats["low_stock_count"] == 1 # Qty remaining is 3, threshold is 10
    assert len(stats["recent_orders"]) == 1
    assert stats["recent_orders"][0]["customer_name"] == "Alice"
