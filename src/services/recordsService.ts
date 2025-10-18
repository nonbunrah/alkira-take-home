export type BookStatus = 'Available' | 'Checked Out'

export interface BookRecord {
  id: string
  title: string
  author: string
  status: BookStatus
  dueDate: string | null
  notes: string
  lastUpdated: string
}

export interface UpdateRecordPayload {
  status: BookStatus
}

const initialRecords: BookRecord[] = [
  {
    id: 'BK-1001',
    title: 'Networking Fundamentals',
    author: 'Priya Sharma',
    status: 'Available',
    dueDate: null,
    notes: 'Ready for checkout',
    lastUpdated: '2024-09-02',
  },
  {
    id: 'BK-1002',
    title: 'Scaling React Applications',
    author: 'Jon Kramer',
    status: 'Checked Out',
    dueDate: '2024-10-18',
    notes: 'Checked out; due in 14 days',
    lastUpdated: '2024-09-28',
  },
  {
    id: 'BK-1003',
    title: 'Designing APIs with Node.js',
    author: 'Lina Hodges',
    status: 'Checked Out',
    dueDate: '2024-10-22',
    notes: 'Due back in 14 days',
    lastUpdated: '2024-10-08',
  },
]

let records = [...initialRecords]

const formatDate = (date: Date) => date.toISOString().slice(0, 10)

const addDays = (date: Date, days: number) => {
  const copy = new Date(date)
  copy.setDate(copy.getDate() + days)
  return copy
}

export const recordsService = {
  async list(): Promise<BookRecord[]> {
    return [...records]
  },

  async update(
    id: string,
    payload: UpdateRecordPayload,
    role: 'readOnly' | 'readWrite',
  ): Promise<BookRecord> {
    if (role !== 'readWrite') {
      throw new Error('You need read/write access to update records.')
    }

    const index = records.findIndex((record) => record.id === id)
    if (index === -1) {
      throw new Error('Record not found.')
    }

    const base = records[index]
    let dueDate = base.dueDate
    let notes = base.notes

    if (payload.status === 'Available') {
      dueDate = null
      notes = 'Ready for checkout'
    } else {
      dueDate = formatDate(addDays(new Date(), 14))
      notes = 'Checked out; due in 14 days'
    }

    const updated: BookRecord = {
      ...base,
      status: payload.status,
      dueDate,
      notes,
      lastUpdated: formatDate(new Date()),
    }

    records = [...records.slice(0, index), updated, ...records.slice(index + 1)]
    return updated
  },

  resetAll() {
    records = [...initialRecords]
  },
}

export type RecordsService = typeof recordsService
