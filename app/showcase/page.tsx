'use client'

import { useState } from 'react'
import {
  Button,
  Badge,
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  Input,
  Textarea,
  Select,
  Modal,
  Alert,
  Avatar,
  Spinner,
  Table,
} from '@/components'

export default function ComponentShowcase() {
  const [modalOpen, setModalOpen] = useState(false)
  const [alertVisible, setAlertVisible] = useState(true)

  // Sample data for table
  const tableData = [
    { id: 1, name: 'Nasi Goreng', price: 'Rp 45,000', status: 'available' as const },
    { id: 2, name: 'Soto Ayam', price: 'Rp 35,000', status: 'available' as const },
    { id: 3, name: 'Satay Ayam', price: 'Rp 50,000', status: 'unavailable' as const },
  ]

  return (
    <div className="min-h-screen bg-gray-50 p-2xl">
      <div className="max-w-6xl mx-auto space-y-3xl">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-md">UI Component Showcase</h1>
          <p className="text-gray-600">Restaurant App Design System</p>
        </div>

        {/* Buttons */}
        <Card>
          <CardHeader>
            <h2 className="text-2xl font-semibold text-gray-900">Buttons</h2>
          </CardHeader>
          <CardBody>
            <div className="space-y-lg">
              {/* Primary */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-md">Primary Variant</p>
                <div className="flex flex-wrap gap-md">
                  <Button size="sm">Small</Button>
                  <Button size="md">Medium</Button>
                  <Button size="lg">Large</Button>
                  <Button size="md" isLoading>
                    Loading...
                  </Button>
                  <Button size="md" disabled>
                    Disabled
                  </Button>
                </div>
              </div>

              {/* Outline */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-md">Outline Variant</p>
                <div className="flex flex-wrap gap-md">
                  <Button variant="outline" size="sm">
                    Small
                  </Button>
                  <Button variant="outline" size="md">
                    Medium
                  </Button>
                  <Button variant="outline" size="lg">
                    Large
                  </Button>
                </div>
              </div>

              {/* Ghost */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-md">Ghost Variant</p>
                <div className="flex flex-wrap gap-md">
                  <Button variant="ghost" size="sm">
                    Small
                  </Button>
                  <Button variant="ghost" size="md">
                    Medium
                  </Button>
                  <Button variant="ghost" size="lg">
                    Large
                  </Button>
                </div>
              </div>

              {/* Danger */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-md">Danger Variant</p>
                <div className="flex flex-wrap gap-md">
                  <Button variant="danger" size="sm">
                    Cancel
                  </Button>
                  <Button variant="danger" size="md">
                    Delete
                  </Button>
                  <Button variant="danger" size="lg">
                    Remove
                  </Button>
                </div>
              </div>

              {/* Full Width */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-md">Full Width</p>
                <Button fullWidth>Place Order</Button>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Badges */}
        <Card>
          <CardHeader>
            <h2 className="text-2xl font-semibold text-gray-900">Badges / Status</h2>
          </CardHeader>
          <CardBody>
            <div className="flex flex-wrap gap-md">
              <Badge status="pending">Pending</Badge>
              <Badge status="confirmed">Confirmed</Badge>
              <Badge status="preparing">Preparing</Badge>
              <Badge status="ready">Ready</Badge>
              <Badge status="completed">Completed</Badge>
              <Badge status="cancelled">Cancelled</Badge>
            </div>
          </CardBody>
        </Card>

        {/* Forms */}
        <Card>
          <CardHeader>
            <h2 className="text-2xl font-semibold text-gray-900">Form Elements</h2>
          </CardHeader>
          <CardBody>
            <div className="space-y-lg max-w-md">
              <Input label="Email" placeholder="user@example.com" />
              <Input label="Password" type="password" placeholder="••••••••" />
              <Textarea label="Notes" placeholder="Add your notes here..." />
              <Select
                label="Category"
                options={[
                  { value: 'food', label: 'Food' },
                  { value: 'drink', label: 'Drink' },
                ]}
              />
              <Input label="With Error" error="This field is required" />
            </div>
          </CardBody>
        </Card>

        {/* Alerts */}
        <Card>
          <CardHeader>
            <h2 className="text-2xl font-semibold text-gray-900">Alerts</h2>
          </CardHeader>
          <CardBody>
            <div className="space-y-md">
              <Alert type="success" message="Your order has been placed successfully!" />
              <Alert type="info" message="This is an informational message." />
              <Alert type="warning" message="Please review your order before confirming." />
              <Alert type="error" message="An error occurred. Please try again." />
              {alertVisible && (
                <Alert
                  type="success"
                  title="Success"
                  message="This is a dismissible alert"
                  dismissible
                  onClose={() => setAlertVisible(false)}
                />
              )}
            </div>
          </CardBody>
        </Card>

        {/* Avatar & Spinner */}
        <Card>
          <CardHeader>
            <h2 className="text-2xl font-semibold text-gray-900">Avatar & Loading</h2>
          </CardHeader>
          <CardBody>
            <div className="space-y-lg">
              <div>
                <p className="text-sm font-medium text-gray-700 mb-md">Avatars</p>
                <div className="flex gap-lg items-center">
                  <Avatar name="John Doe" size="sm" />
                  <Avatar name="Jane Smith" size="md" />
                  <Avatar name="Bob Wilson" size="lg" />
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-700 mb-md">Spinners</p>
                <div className="flex gap-lg items-center">
                  <Spinner size="sm" color="orange" />
                  <Spinner size="md" color="gray" />
                  <Spinner size="lg" color="orange" />
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Modal */}
        <Card>
          <CardHeader>
            <h2 className="text-2xl font-semibold text-gray-900">Modal</h2>
          </CardHeader>
          <CardBody>
            <Button onClick={() => setModalOpen(true)}>Open Modal</Button>

            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Order Details">
              <div className="space-y-md">
                <p>Order #ORD-001</p>
                <p>Status: Confirmed</p>
                <p>Total: Rp 125,000</p>
              </div>
            </Modal>
          </CardBody>
        </Card>

        {/* Table */}
        <Card>
          <CardHeader>
            <h2 className="text-2xl font-semibold text-gray-900">Table</h2>
          </CardHeader>
          <CardBody>
            <Table
              columns={[
                { header: 'Name', accessor: 'name', width: '40%' },
                { header: 'Price', accessor: 'price', align: 'right' },
                {
                  header: 'Status',
                  accessor: (row) => (
                    <Badge status={row.status === 'available' ? 'ready' : 'cancelled'}>
                      {row.status}
                    </Badge>
                  ),
                },
              ]}
              data={tableData}
              keyExtractor={(item) => item.id}
            />
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
