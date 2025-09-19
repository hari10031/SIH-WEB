import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function formatDate(date) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(date))
}

export function getStatusColor(status) {
  const colors = {
    'Submitted': 'status-submitted',
    'Acknowledged': 'status-acknowledged',
    'In-progress': 'status-in-progress',
    'Resolved': 'status-resolved'
  }
  return colors[status] || 'status-submitted'
}

export function getPriorityColor(priority) {
  const colors = {
    'Low': 'priority-low',
    'Medium': 'priority-medium',
    'High': 'priority-high',
    'Critical': 'priority-critical'
  }
  return colors[priority] || 'priority-medium'
} 