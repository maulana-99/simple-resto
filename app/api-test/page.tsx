'use client'

import { useState, useEffect } from 'react'
import { Button, Card, CardHeader, CardBody, Input, Select, Spinner, Alert } from '@/components'

interface APIResponse {
  success: boolean
  data?: any
  error?: string
}

export default function APITestPage() {
  const [response, setResponse] = useState<APIResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [menu, setMenu] = useState<any>(null)
  const [selectedItemId, setSelectedItemId] = useState<string>('')
  const [orderId, setOrderId] = useState<string>('')
  const [quantity, setQuantity] = useState<string>('1')

  useEffect(() => {
    loadMenu()
  }, [])

  const loadMenu = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/menu')
      const data = await res.json()
      setMenu(data.data)
      if (data.data?.categories?.[0]?.items?.[0]) {
        setSelectedItemId(data.data.categories[0].items[0].id)
      }
      setResponse(data)
    } catch (error) {
      setResponse({ success: false, error: String(error) })
    } finally {
      setLoading(false)
    }
  }

  const testAPI = async (endpoint: string, method: string = 'GET', body?: any) => {
    try {
      setLoading(true)
      const options: RequestInit = { method, headers: { 'Content-Type': 'application/json' } }
      if (body) options.body = JSON.stringify(body)

      const res = await fetch(`/api${endpoint}`, options)
      const data = await res.json()
      setResponse(data)
    } catch (error) {
      setResponse({ success: false, error: String(error) })
    } finally {
      setLoading(false)
    }
  }

  const menuItems = menu?.categories?.flatMap((cat: any) => cat.items) || []

  return (
    <div className="min-h-screen bg-gray-50 p-lg">
      <div className="max-w-6xl mx-auto space-y-2xl">
        <h1 className="text-3xl font-bold text-gray-900">API Test Console</h1>

        {/* Seed Data */}
        <Card>
          <CardHeader>
            <h2 className="text-2xl font-semibold text-gray-900">Seed Data</h2>
          </CardHeader>
          <CardBody>
            <p className="text-sm text-gray-600 mb-md">
              Click button below to populate database with test users and menu items
            </p>
            <Button onClick={() => testAPI('/seed', 'POST')} fullWidth>
              Seed Database
            </Button>
          </CardBody>
        </Card>

        {/* Menu & Order Test */}
        <Card>
          <CardHeader>
            <h2 className="text-2xl font-semibold text-gray-900">Create Test Order</h2>
          </CardHeader>
          <CardBody>
            <div className="space-y-md max-w-md">
              <Select
                label="Menu Item"
                value={selectedItemId}
                onChange={(e) => setSelectedItemId(e.target.value)}
                options={menuItems.map((item: any) => ({
                  value: item.id,
                  label: `${item.name} (Rp ${item.price})`,
                }))}
              />

              <Input
                label="Quantity"
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                min="1"
              />

              <Button
                onClick={() =>
                  testAPI('/orders', 'POST', {
                    items: [{ menuItemId: selectedItemId, quantity: parseInt(quantity) }],
                  })
                }
                fullWidth
              >
                Create Order
              </Button>
            </div>
          </CardBody>
        </Card>

        {/* Order Status Tests */}
        <Card>
          <CardHeader>
            <h2 className="text-2xl font-semibold text-gray-900">Order Operations</h2>
          </CardHeader>
          <CardBody>
            <div className="space-y-md max-w-md">
              <Input
                label="Order ID"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="Paste order ID here"
              />

              <div className="flex flex-wrap gap-md">
                <Button variant="outline" onClick={() => testAPI(`/orders/${orderId}`)} size="sm">
                  Get Order
                </Button>
                <Button variant="outline" onClick={() => testAPI('/orders?limit=10')} size="sm">
                  List Orders
                </Button>
              </div>

              {orderId && (
                <div className="space-y-md border-t border-gray-200 pt-md">
                  <p className="text-sm font-medium text-gray-700">Update Order Status</p>
                  <div className="flex flex-wrap gap-sm">
                    {['confirmed', 'preparing', 'ready', 'completed'].map((status) => (
                      <Button
                        key={status}
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          testAPI(`/orders/${orderId}/status`, 'PUT', {
                            status,
                          })
                        }
                      >
                        {status}
                      </Button>
                    ))}
                  </div>

                  <p className="text-sm font-medium text-gray-700 mt-md">Payment</p>
                  <div className="flex flex-wrap gap-sm">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        testAPI(`/orders/${orderId}/payment`, 'POST', {
                          method: 'cash',
                          amount: 100000,
                        })
                      }
                    >
                      Create Payment
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        testAPI(`/orders/${orderId}/payment`, 'PUT', {
                          status: 'paid',
                        })
                      }
                    >
                      Mark Paid
                    </Button>
                  </div>

                  <p className="text-sm font-medium text-gray-700 mt-md">Danger Zone</p>
                  <Button
                    variant="danger"
                    size="sm"
                    fullWidth
                    onClick={() =>
                      testAPI(`/orders/${orderId}/cancel`, 'POST', {
                        reason: 'Test cancel',
                      })
                    }
                  >
                    Cancel Order
                  </Button>
                </div>
              )}
            </div>
          </CardBody>
        </Card>

        {/* Response Display */}
        <Card>
          <CardHeader>
            <h2 className="text-2xl font-semibold text-gray-900">Debug Info</h2>
          </CardHeader>
          <CardBody>
            <p className="text-sm text-gray-600">Menu loaded: {menu ? 'Yes' : 'No'}</p>
            <p className="text-sm text-gray-600">Categories: {menu?.categories?.length || 0}</p>
            <p className="text-sm text-gray-600">Menu items: {menuItems.length}</p>
            <p className="text-sm text-gray-600">Selected item ID: {selectedItemId}</p>
          </CardBody>
        </Card>

        {/* Response Display */}
        <Card>
          <CardHeader>
            <h2 className="text-2xl font-semibold text-gray-900">Response</h2>
          </CardHeader>
          <CardBody>
            {loading && <Spinner size="md" />}

            {response && !loading && (
              <>
                {response.success ? (
                  <Alert type="success" message="Request successful" />
                ) : (
                  <Alert type="error" message={`Error: ${response.error}`} />
                )}

                <pre className="bg-gray-100 p-lg rounded-md text-xs overflow-auto max-h-96 mt-md">
                  {JSON.stringify(response, null, 2)}
                </pre>
              </>
            )}

            {!response && !loading && <p className="text-gray-500">No response yet. Make a request.</p>}
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
