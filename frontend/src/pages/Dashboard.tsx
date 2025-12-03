import { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import { Card, CardContent, CardHeader, CardTitle } from '../components/Card'
import { Button } from '../components/Button'
import { Input } from '../components/Input'
import { Label } from '../components/Label'
import { reportsApi, storesApi } from '../services/api'
import type { ReportStats, Report, Store } from '../types'
import { formatCurrency, formatDate } from '../lib/utils'

export default function Dashboard() {
  const [stats, setStats] = useState<ReportStats | null>(null)
  const [recentReports, setRecentReports] = useState<Report[]>([])
  const [stores, setStores] = useState<Store[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAddingStore, setIsAddingStore] = useState(false)
  const [editingStore, setEditingStore] = useState<Store | null>(null)
  const [storeName, setStoreName] = useState('')
  const [storeError, setStoreError] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, reportsData, storesData] = await Promise.all([
          reportsApi.getStats(),
          reportsApi.getAll(),
          storesApi.getAll(),
        ])
        setStats(statsData)
        setRecentReports(reportsData.slice(0, 5))
        setStores(storesData)
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  const fetchStores = async () => {
    try {
      const data = await storesApi.getAll()
      setStores(data)
    } catch (error) {
      console.error('Failed to fetch stores:', error)
    }
  }

  const handleCreateStore = async (e: React.FormEvent) => {
    e.preventDefault()
    setStoreError('')

    try {
      await storesApi.create({ name: storeName })
      await fetchStores()
      setIsAddingStore(false)
      setStoreName('')
    } catch (error: any) {
      setStoreError(error.response?.data?.error || 'Failed to create store')
    }
  }

  const handleUpdateStore = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingStore) return
    setStoreError('')

    try {
      await storesApi.update(editingStore.id, { name: storeName })
      await fetchStores()
      setEditingStore(null)
      setStoreName('')
      setIsAddingStore(false)
    } catch (error: any) {
      setStoreError(error.response?.data?.error || 'Failed to update store')
    }
  }

  const handleEditStore = (store: Store) => {
    setEditingStore(store)
    setStoreName(store.name)
    setIsAddingStore(true)
  }

  const handleDeleteStore = async (id: number) => {
    if (!confirm('Are you sure you want to delete this store?')) return

    try {
      await storesApi.delete(id)
      await fetchStores()
    } catch (error) {
      console.error('Failed to delete store:', error)
    }
  }

  const resetStoreForm = () => {
    setStoreName('')
    setStoreError('')
    setEditingStore(null)
    setIsAddingStore(false)
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading...</div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">Overview of your expense reports</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-medium text-gray-600">
                Total Reports
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.total_reports || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-medium text-gray-600">
                Total Amount
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {formatCurrency(stats?.total_amount || 0)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-medium text-gray-600">
                Average Amount
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {formatCurrency(stats?.average_amount || 0)}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Store Names</CardTitle>
                <Button
                  size="sm"
                  onClick={() => {
                    setIsAddingStore(!isAddingStore)
                    if (isAddingStore) resetStoreForm()
                  }}
                >
                  {isAddingStore ? 'Cancel' : '+ Add Store'}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {isAddingStore && (
                <form onSubmit={editingStore ? handleUpdateStore : handleCreateStore} className="mb-4 space-y-3">
                  {storeError && (
                    <div className="p-3 rounded-md bg-destructive/15 text-destructive text-sm">
                      {storeError}
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="storeName">Store Name *</Label>
                    <Input
                      id="storeName"
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      placeholder="Enter store name"
                      required
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" size="sm">
                      {editingStore ? 'Update' : 'Add'}
                    </Button>
                    <Button type="button" size="sm" variant="outline" onClick={resetStoreForm}>
                      Cancel
                    </Button>
                  </div>
                </form>
              )}
              {stores.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No stores yet</p>
              ) : (
                <div className="space-y-2">
                  {stores.map((store) => (
                    <div
                      key={store.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <span className="font-medium">{store.name}</span>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditStore(store)}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteStore(store.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Reports</CardTitle>
            </CardHeader>
            <CardContent>
              {recentReports.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No reports yet</p>
              ) : (
                <div className="space-y-4">
                  {recentReports.map((report) => (
                    <div
                      key={report.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div>
                        <h4 className="font-medium">{report.store_name}</h4>
                        <p className="text-sm text-gray-600">{report.location}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {formatDate(report.report_date)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold">
                          {formatCurrency(report.amount)}
                        </p>
                        {report.receipt_url && (
                          <a
                            href={report.receipt_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary hover:underline"
                          >
                            View Receipt
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  )
}
