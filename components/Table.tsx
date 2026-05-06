'use client'

import React from 'react'

export interface TableColumn<T> {
  header: string
  accessor: keyof T | ((item: T) => React.ReactNode)
  width?: string
  align?: 'left' | 'center' | 'right'
}

export interface TableProps<T> {
  columns: TableColumn<T>[]
  data: T[]
  keyExtractor: (item: T, index: number) => string | number
  onRowClick?: (item: T) => void
  loading?: boolean
  empty?: string
}

export const Table = React.forwardRef<
  HTMLTableElement,
  TableProps<any>
>(
  ({
    columns,
    data,
    keyExtractor,
    onRowClick,
    loading = false,
    empty = 'No data available',
  }, ref) => {
    const getAlignClass = (align: 'left' | 'center' | 'right' = 'left') => {
      const alignMap = {
        left: 'text-left',
        center: 'text-center',
        right: 'text-right',
      }
      return alignMap[align]
    }

    const getColumnValue = (item: any, column: TableColumn<any>) => {
      if (typeof column.accessor === 'function') {
        return column.accessor(item)
      }
      return item[column.accessor]
    }

    if (loading) {
      return (
        <div className="flex justify-center items-center py-2xl">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
        </div>
      )
    }

    if (data.length === 0) {
      return (
        <div className="text-center py-2xl text-gray-500">
          <p>{empty}</p>
        </div>
      )
    }

    return (
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table ref={ref} className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              {columns.map((column, i) => (
                <th
                  key={i}
                  style={{ width: column.width }}
                  className={`px-lg py-md text-sm font-semibold text-gray-900 ${getAlignClass(
                    column.align,
                  )}`}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((item, itemIndex) => (
              <tr
                key={keyExtractor(item, itemIndex)}
                onClick={() => onRowClick?.(item)}
                className={`border-b border-gray-200 transition-colors ${
                  onRowClick ? 'hover:bg-gray-50 cursor-pointer' : ''
                }`}
              >
                {columns.map((column, colIndex) => (
                  <td
                    key={colIndex}
                    className={`px-lg py-md text-sm text-gray-700 ${getAlignClass(
                      column.align,
                    )}`}
                  >
                    {getColumnValue(item, column)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  },
)

Table.displayName = 'Table'
