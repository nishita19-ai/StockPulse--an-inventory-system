import uuid

def test_list_customers_empty(client):
    response = client.get("/api/customers")
    assert response.status_code == 200
    assert response.json()["data"] == []

def test_create_customer(client):
    payload = {
        "name": "Alice Smith",
        "email": "alice@example.com",
        "phone": "+1234567890",
        "address": "123 Main St"
    }
    response = client.post("/api/customers", json=payload)
    assert response.status_code == 201
    data = response.json()["data"]
    assert data["name"] == "Alice Smith"
    assert data["email"] == "alice@example.com"
    assert data["total_orders"] == 0

def test_create_customer_invalid_email(client):
    payload = {
        "name": "Bob",
        "email": "invalid-email",
    }
    response = client.post("/api/customers", json=payload)
    assert response.status_code == 422
    assert response.json()["success"] is False

def test_create_customer_duplicate_email(client):
    payload = {
        "name": "User One",
        "email": "duplicate@example.com"
    }
    response1 = client.post("/api/customers", json=payload)
    assert response1.status_code == 201
    
    payload["name"] = "User Two"
    response2 = client.post("/api/customers", json=payload)
    assert response2.status_code == 400
    assert "already exists" in response2.json()["message"]

def test_get_customer_by_id(client):
    payload = {
        "name": "Charlie",
        "email": "charlie@example.com"
    }
    customer = client.post("/api/customers", json=payload).json()["data"]
    customer_id = customer["id"]
    
    response = client.get(f"/api/customers/{customer_id}")
    assert response.status_code == 200
    data = response.json()["data"]
    assert data["name"] == "Charlie"
    assert data["orders"] == []
    
    # Non-existent customer
    response_404 = client.get(f"/api/customers/{uuid.uuid4()}")
    assert response_404.status_code == 404

def test_update_customer(client):
    payload = {
        "name": "Dave",
        "email": "dave@example.com"
    }
    customer = client.post("/api/customers", json=payload).json()["data"]
    customer_id = customer["id"]
    
    update_payload = {
        "name": "David",
        "phone": "99999"
    }
    response = client.put(f"/api/customers/{customer_id}", json=update_payload)
    assert response.status_code == 200
    data = response.json()["data"]
    assert data["name"] == "David"
    assert data["phone"] == "99999"

def test_delete_customer(client):
    payload = {
        "name": "Eve",
        "email": "eve@example.com"
    }
    customer = client.post("/api/customers", json=payload).json()["data"]
    customer_id = customer["id"]
    
    response = client.delete(f"/api/customers/{customer_id}")
    assert response.status_code == 200
    
    get_res = client.get(f"/api/customers/{customer_id}")
    assert get_res.status_code == 404
