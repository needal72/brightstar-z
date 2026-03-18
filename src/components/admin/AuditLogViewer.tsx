'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'

interface AuditLogEntry {
  id: string
  action: string
  entityType: string
  entityId?: string | null
  details?: string | null
  ipAddress?: string | null
  userAgent?: string | null
  createdAt: string
  user?: {
    name?: string | null
    email: string
  } | null
}

interface AuditLogViewerProps {
  logs: AuditLogEntry[]
  isLoading?: boolean
}

const ACTION_COLORS: Record<string, string> = {
  CREATE: 'bg-green-100 text-green-800',
  UPDATE: 'bg-blue-100 text-blue-800',
  DELETE: 'bg-red-100 text-red-800',
  LOGIN: 'bg-purple-100 text-purple-800',
  LOGOUT: 'bg-gray-100 text-gray-800',
  ERROR_OCCURRED: 'bg-red-100 text-red-800',
}

const ENTITY_ICONS: Record<string, string> = {
  Lead: '👤',
  Message: '✉️',
  User: '👤',
  Error: '⚠️',
}

function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString()
}

export function AuditLogViewer({ logs, isLoading }: AuditLogViewerProps) {
  const [expandedLog, setExpandedLog] = useState<string | null>(null)

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="animate-pulse">Loading audit logs...</div>
        </CardContent>
      </Card>
    )
  }

  const getActionColor = (action: string): string => {
    return ACTION_COLORS[action] || 'bg-gray-100 text-gray-800'
  }

  const getEntityIcon = (type: string): string => {
    return ENTITY_ICONS[type] || '📄'
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Audit Trail</span>
          <Badge variant="outline">{logs.length} entries</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[150px]">Timestamp</TableHead>
                <TableHead className="w-[120px]">Action</TableHead>
                <TableHead className="w-[150px]">Entity</TableHead>
                <TableHead className="w-[200px]">User</TableHead>
                <TableHead className="w-[200px]">Details</TableHead>
                <TableHead className="w-[120px]">IP Address</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted py-4">
                    No audit logs recorded
                  </TableCell>
                </TableRow>
              ) : (
                logs.map((log) => {
                  let parsedDetails = null
                  try {
                    parsedDetails = log.details ? JSON.parse(log.details) : null
                  } catch {
                    parsedDetails = null
                  }
                  const isExpanded = expandedLog === log.id

                  return (
                    <TableRow
                      key={log.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => setExpandedLog(isExpanded ? null : log.id)}
                    >
                      <TableCell className="text-sm">
                        {formatDateTime(log.createdAt)}
                      </TableCell>
                      <TableCell>
                        <Badge className={getActionColor(log.action)}>
                          {log.action}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span>{getEntityIcon(log.entityType)}</span>
                          <span className="text-sm">{log.entityType}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {log.user ? (
                          <div>
                            <div className="font-medium text-sm">{log.user.name || 'Unknown'}</div>
                            <div className="text-xs text-muted">{log.user.email}</div>
                          </div>
                        ) : (
                          <span className="text-muted text-sm">System</span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm max-w-[200px] truncate">
                        {isExpanded && parsedDetails ? (
                          <pre className="text-xs whitespace-pre-wrap overflow-auto">
                            {JSON.stringify(parsedDetails, null, 2)}
                          </pre>
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm">
                        {log.ipAddress || '-'}
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
