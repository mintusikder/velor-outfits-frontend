const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// ========================================
// CREATE ORDER
// ========================================

export async function createOrder(orderData) {
  const response = await fetch(`${API_URL}/api/v1/orders`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(orderData),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to place order."
    );
  }

  return result;
}