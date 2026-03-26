import { defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300))
  
  return {
    success: true,
    data: {
      total: 12450,
      active: 8920,
      prospect: 3530
    }
  }
})
