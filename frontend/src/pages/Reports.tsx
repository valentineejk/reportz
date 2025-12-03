import { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import { Button } from '../components/Button'
import { Input } from '../components/Input'
import { Label } from '../components/Label'
import { Select } from '../components/Select'
import { Card, CardContent, CardHeader, CardTitle } from '../components/Card'
import { reportsApi, storesApi } from '../services/api'
import type { Report, CreateReportInput, Store } from '../types'
import { formatCurrency, formatDate } from '../lib/utils'

export default function Reports() {
  const [reports, setReports] = useState<Report[]>([])
  const [filteredReports, setFilteredReports] = useState<Report[]>([])
  const [stores, setStores] = useState<Store[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [editingReport, setEditingReport] = useState<Report | null>(null)

  // Filter states
  const [locationFilter, setLocationFilter] = useState('')
  const [monthFilter, setMonthFilter] = useState('')
  const [yearFilter, setYearFilter] = useState('')

  // Form states
  const [storeName, setStoreName] = useState('')
  const [amount, setAmount] = useState('')
  const [location, setLocation] = useState('')
  const [reportDate, setReportDate] = useState('')
  const [receipt, setReceipt] = useState<File | null>(null)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    fetchReports()
    fetchStores()
  }, [])

  const fetchStores = async () => {
    try {
      const data = await storesApi.getAll()
      setStores(data)
    } catch (error) {
      console.error('Failed to fetch stores:', error)
    }
  }

  useEffect(() => {
    applyFilters()
  }, [reports, locationFilter, monthFilter, yearFilter])

  const fetchReports = async () => {
    try {
      const data = await reportsApi.getAll()
      setReports(data)
    } catch (error) {
      console.error('Failed to fetch reports:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...reports]

    if (locationFilter) {
      filtered = filtered.filter((r) =>
        r.location.toLowerCase().includes(locationFilter.toLowerCase())
      )
    }

    if (monthFilter && yearFilter) {
      filtered = filtered.filter((r) => {
        const date = new Date(r.report_date)
        return (
          date.getMonth() + 1 === parseInt(monthFilter) &&
          date.getFullYear() === parseInt(yearFilter)
        )
      })
    }

    setFilteredReports(filtered)
  }

  const resetForm = () => {
    setStoreName('')
    setAmount('')
    setLocation('')
    setReportDate('')
    setReceipt(null)
    setFormError('')
    setEditingReport(null)
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')

    try {
      const input: CreateReportInput = {
        store_name: storeName,
        amount: parseFloat(amount),
        location,
        report_date: reportDate || undefined,
        receipt: receipt || undefined,
      }

      await reportsApi.create(input)
      await fetchReports()
      setIsCreating(false)
      resetForm()
    } catch (error: any) {
      setFormError(error.response?.data?.error || 'Failed to create report')
    }
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingReport) return
    setFormError('')

    try {
      await reportsApi.update(editingReport.id, {
        store_name: storeName,
        amount: parseFloat(amount),
        location,
        report_date: reportDate || undefined,
        receipt: receipt || undefined,
      })
      await fetchReports()
      setIsCreating(false)
      resetForm()
    } catch (error: any) {
      setFormError(error.response?.data?.error || 'Failed to update report')
    }
  }

  const handleEdit = (report: Report) => {
    setEditingReport(report)
    setStoreName(report.store_name)
    setAmount(report.amount)
    setLocation(report.location)
    setReportDate(report.report_date.split('T')[0])
    setIsCreating(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this report?')) return

    try {
      await reportsApi.delete(id)
      await fetchReports()
    } catch (error) {
      console.error('Failed to delete report:', error)
    }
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Reports</h1>
            <p className="text-gray-600 mt-2">Manage your expense reports</p>
          </div>
          <Button
            onClick={() => {
              setIsCreating(!isCreating)
              if (isCreating) resetForm()
            }}
          >
            {isCreating ? 'Cancel' : '+ New Report'}
          </Button>
        </div>

        {isCreating && (
          <Card>
            <CardHeader>
              <CardTitle>{editingReport ? 'Edit Report' : 'Create New Report'}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={editingReport ? handleUpdate : handleCreate} className="space-y-4">
                {formError && (
                  <div className="p-3 rounded-md bg-destructive/15 text-destructive text-sm">
                    {formError}
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="storeName">Store Name *</Label>
                    {stores.length > 0 ? (
                      <Select
                        id="storeName"
                        value={storeName}
                        onChange={(e) => setStoreName(e.target.value)}
                        required
                      >
                        <option value="">Select a store</option>
                        {stores.map((store) => (
                          <option key={store.id} value={store.name}>
                            {store.name}
                          </option>
                        ))}
                      </Select>
                    ) : (
                      <div className="text-sm text-gray-500 p-2 bg-gray-50 rounded-md">
                        No stores available. Please add stores in the Dashboard first.
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount *</Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Location *</Label>
                    <Input
                      id="location"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reportDate">Date</Label>
                    <Input
                      id="reportDate"
                      type="date"
                      value={reportDate}
                      onChange={(e) => setReportDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="receipt">Receipt</Label>
                    <Input
                      id="receipt"
                      type="file"
                      accept="image/*"
                      onChange={(e) => setReceipt(e.target.files?.[0] || null)}
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button type="submit">
                    {editingReport ? 'Update Report' : 'Create Report'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsCreating(false)
                      resetForm()
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Filter Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="locationFilter">Location</Label>
                <Input
                  id="locationFilter"
                  placeholder="Filter by location"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="yearFilter">Year</Label>
                <Input
                  id="yearFilter"
                  type="number"
                  placeholder="2024"
                  value={yearFilter}
                  onChange={(e) => setYearFilter(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="monthFilter">Month</Label>
                <Input
                  id="monthFilter"
                  type="number"
                  min="1"
                  max="12"
                  placeholder="1-12"
                  value={monthFilter}
                  onChange={(e) => setMonthFilter(e.target.value)}
                />
              </div>
            </div>
            {(locationFilter || monthFilter || yearFilter) && (
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setLocationFilter('')
                  setMonthFilter('')
                  setYearFilter('')
                }}
              >
                Clear Filters
              </Button>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-4">
          {filteredReports.length === 0 ? (
            <Card>
              <CardContent className="py-12">
                <p className="text-center text-gray-500">
                  {reports.length === 0 ? 'No reports yet' : 'No reports match your filters'}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredReports.map((report) => (
              <Card key={report.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold">{report.store_name}</h3>
                      <div className="mt-2 space-y-1 text-sm text-gray-600">
                        <p>Location: {report.location}</p>
                        <p>Date: {formatDate(report.report_date)}</p>
                        <p className="text-lg font-semibold text-gray-900 mt-2">
                          {formatCurrency(report.amount)}
                        </p>
                        {report.receipt_url && (
                          <a
                            href={report.receipt_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline inline-block mt-2"
                          >
                            View Receipt →
                          </a>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(report)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(report.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </Layout>
  )
}
