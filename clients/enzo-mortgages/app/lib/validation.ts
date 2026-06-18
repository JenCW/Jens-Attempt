/**
 * Input Validation & Sanitization Utilities
 *
 * Provides security-focused validation and sanitization for user inputs.
 * Protects against XSS, injection attacks, and malformed data.
 */

import { z } from 'zod'

/**
 * Sanitize string input to prevent XSS attacks
 * Removes potentially dangerous HTML/script tags and attributes
 */
export function sanitizeString(input: string): string {
  if (!input) return ''

  return input
    .trim()
    // Remove HTML tags
    .replace(/<[^>]*>/g, '')
    // Remove script event handlers
    .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')
    // Remove javascript: protocols
    .replace(/javascript:/gi, '')
    // Remove data: protocols (can be used for XSS)
    .replace(/data:text\/html/gi, '')
    // Normalize whitespace
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Sanitize name fields (first name, last name)
 * Allows letters, spaces, hyphens, apostrophes
 */
export function sanitizeName(name: string): string {
  if (!name) return ''

  return name
    .trim()
    // Keep only valid name characters
    .replace(/[^a-zA-Z\s\-']/g, '')
    // Normalize whitespace
    .replace(/\s+/g, ' ')
    // Capitalize properly
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
    .trim()
}

/**
 * Sanitize and format phone number
 * Accepts any format, extracts digits, and formats consistently
 * Handles: (555) 123-4567, 555-123-4567, 5551234567, +1 555 123 4567, etc.
 */
export function sanitizePhone(phone: string): string {
  if (!phone) return ''

  // Remove all non-digit characters
  const digits = phone.replace(/\D/g, '')

  // Accept 11-digit numbers that start with country code "1" (US)
  const normalizedDigits = digits.length === 11 && digits.startsWith('1')
    ? digits.slice(1)
    : digits

  // Must have at least 10 digits (US phone numbers)
  if (normalizedDigits.length < 10) {
    throw new Error('Phone number must contain at least 10 digits')
  }

  // If more than 10 digits, take the last 10 (handles international formats)
  const phoneDigits = normalizedDigits.length > 10 
    ? normalizedDigits.slice(-10)
    : normalizedDigits

  // Format as (XXX) XXX-XXXX for consistency
  return `(${phoneDigits.slice(0, 3)}) ${phoneDigits.slice(3, 6)}-${phoneDigits.slice(6)}`
}

/**
 * Sanitize email address
 * Converts to lowercase, trims whitespace
 */
export function sanitizeEmail(email: string): string {
  if (!email) return ''

  return email
    .trim()
    .toLowerCase()
    // Remove any HTML encoding
    .replace(/&[#\w]+;/g, '')
}

/**
 * Sanitize numeric input
 * Removes non-numeric characters, preserves decimal point
 */
export function sanitizeNumeric(input: string | number): number {
  if (typeof input === 'number') return input

  const cleaned = input.replace(/[^0-9.]/g, '')
  const number = parseFloat(cleaned)

  if (isNaN(number)) {
    throw new Error('Invalid numeric value')
  }

  return number
}

/**
 * Sanitize currency input
 * Parses $1,234.56 format to 1234.56
 */
export function sanitizeCurrency(input: string | number): number {
  if (typeof input === 'number') return input

  const cleaned = input.replace(/[$,]/g, '')
  return sanitizeNumeric(cleaned)
}

/**
 * Sanitize address input
 * Allows alphanumeric, spaces, commas, periods, hyphens
 */
export function sanitizeAddress(address: string): string {
  if (!address) return ''

  return address
    .trim()
    // Keep only valid address characters
    .replace(/[^a-zA-Z0-9\s,.\-#]/g, '')
    // Normalize whitespace
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Validate SSN format (if needed)
 * Returns sanitized XXX-XX-XXXX format
 * NOTE: Store SSNs encrypted, never in plain text!
 */
export function sanitizeSSN(ssn: string): string {
  if (!ssn) return ''

  // Remove all non-digit characters
  const digits = ssn.replace(/\D/g, '')

  if (digits.length !== 9) {
    throw new Error('SSN must be 9 digits')
  }

  // Format as XXX-XX-XXXX
  return `${digits.slice(0, 3)}-${digits.slice(3, 5)}-${digits.slice(5)}`
}

/**
 * Redact SSN for display/logging
 * Shows only last 4 digits: ***-**-1234
 */
export function redactSSN(ssn: string): string {
  const cleaned = ssn.replace(/\D/g, '')
  if (cleaned.length !== 9) return '***-**-****'
  return `***-**-${cleaned.slice(5)}`
}

/**
 * Detect potential SQL injection patterns
 * Returns true if suspicious patterns found
 */
export function detectSQLInjection(input: string): boolean {
  const sqlPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE)\b)/i,
    /(--|;|\/\*|\*\/|xp_|sp_)/i,
    /(\bOR\b.*=.*|1\s*=\s*1|'\s*OR\s*'1'\s*=\s*'1)/i,
    /(\bUNION\b.*\bSELECT\b)/i,
  ]

  return sqlPatterns.some(pattern => pattern.test(input))
}

/**
 * Detect potential XSS patterns
 * Returns true if suspicious patterns found
 */
export function detectXSS(input: string): boolean {
  const xssPatterns = [
    /<script\b[^>]*>/i,
    /javascript:/i,
    /on\w+\s*=/i,
    /<iframe\b[^>]*>/i,
    /eval\s*\(/i,
    /<object\b[^>]*>/i,
    /<embed\b[^>]*>/i,
  ]

  return xssPatterns.some(pattern => pattern.test(input))
}

/**
 * Comprehensive input validation
 * Throws error if suspicious patterns detected
 */
export function validateInput(input: string, fieldName: string = 'Input'): string {
  if (!input) return ''

  if (detectSQLInjection(input)) {
    console.warn(`Potential SQL injection detected in ${fieldName}:`, input)
    throw new Error(`Invalid ${fieldName}: suspicious content detected`)
  }

  if (detectXSS(input)) {
    console.warn(`Potential XSS detected in ${fieldName}:`, input)
    throw new Error(`Invalid ${fieldName}: suspicious content detected`)
  }

  return input
}

// ============================================================================
// Zod Validation Schemas
// ============================================================================

/**
 * Email validation schema
 */
export const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .email('Invalid email address')
  .max(255, 'Email is too long')
  .transform(sanitizeEmail)

/**
 * Phone validation schema
 * Accepts any format - extracts digits and auto-formats
 * Examples: (555) 123-4567, 555-123-4567, 5551234567, +1 555 123 4567, 555.123.4567
 */
export const phoneSchema = z
  .string()
  .min(1, 'Phone number is required')
  .max(30, 'Phone number is too long')
  .transform(phone => {
    // Extract digits to check minimum length
    const digits = phone.replace(/\D/g, '')
    const normalizedDigits = digits.length === 11 && digits.startsWith('1')
      ? digits.slice(1)
      : digits
    const phoneDigits = normalizedDigits.length > 10 
      ? normalizedDigits.slice(-10)
      : normalizedDigits

    // Must have at least 10 digits
    if (phoneDigits.length < 10) {
      throw new z.ZodError([
        {
          code: 'custom',
          message: `Phone number must contain at least 10 digits (found ${phoneDigits.length})`,
          path: [],
        },
      ])
    }

    try {
      return sanitizePhone(phone)
    } catch (error) {
      throw new z.ZodError([
        {
          code: 'custom',
          message: error instanceof Error ? error.message : 'Invalid phone number format',
          path: [],
        },
      ])
    }
  })

/**
 * Name validation schema
 */
export const nameSchema = z
  .string()
  .min(1, 'Name is required')
  .max(50, 'Name is too long')
  // Sanitize first (strip punctuation like "."), then validate the cleaned result.
  .transform(sanitizeName)
  .refine((value) => value.length > 0, 'Name is required')
  .refine(
    (value) => /^[a-zA-Z\s\-']+$/.test(value),
    'Name can only contain letters, spaces, hyphens, and apostrophes'
  )

/**
 * Address validation schema
 */
export const addressSchema = z
  .string()
  .min(5, 'Address must be at least 5 characters')
  .max(200, 'Address is too long')
  .transform(sanitizeAddress)

/**
 * City validation schema
 */
export const citySchema = z
  .string()
  .min(2, 'City is required')
  .max(100, 'City is too long')
  .transform(value => sanitizeString(value))

/**
 * ZIP/postal code validation schema
 */
export const zipSchema = z
  .string()
  .min(5, 'ZIP code must be 5 digits')
  .max(10, 'ZIP code is too long')
  .transform(value => value.replace(/[^\d-]/g, '').trim())
  .refine(val => /^(\d{5})(-\d{4})?$/.test(val), 'ZIP code must be 5 digits or ZIP+4')

/**
 * Currency/numeric validation schema
 */
export const currencySchema = z
  .union([z.string(), z.number()])
  .transform(sanitizeCurrency)
  .refine(val => val >= 0, 'Amount must be positive')
  .refine(val => val <= 100000000, 'Amount exceeds maximum')

/**
 * Credit score validation schema
 */
export const creditScoreSchema = z
  .union([z.string(), z.number()])
  .transform(val => (typeof val === 'string' ? sanitizeNumeric(val) : val))
  .refine(val => val >= 300, 'Credit score must be at least 300')
  .refine(val => val <= 850, 'Credit score cannot exceed 850')

/**
 * SSN validation schema (use only if necessary)
 */
export const ssnSchema = z
  .string()
  .regex(/^\d{3}-?\d{2}-?\d{4}$/, 'Invalid SSN format')
  .transform(sanitizeSSN)

/**
 * Timeline validation schema
 */
// Accept legacy form value "0-3months" and normalize to the API schema value.
// (Historical: some UI uses "0-3months" but the standard enum is "1-3months".)
const timelineRawSchema = z.enum([
  'asap',
  '1-3months',
  '3-6months',
  '6plus',
  'exploring',
  '0-3months',
])

export const timelineSchema = timelineRawSchema.transform((value) =>
  value === '0-3months' ? '1-3months' : value
)

/**
 * Lead type validation schema
 * Must match Airtable dropdown options exactly:
 * Quick Lead, Lead Magnet, Valuation, Investment Property, Pre-Approval, Rate Quote, Contact
 * Legacy values also supported: Purchase, Refinance, Home Purchase, Cash-Out Refinance
 */
export const leadTypeSchema = z.enum([
  // Airtable dropdown options
  'Quick Lead',
  'Lead Magnet',
  'Valuation',
  'Investment Property',
  'Pre-Approval',
  'Rate Quote',
  'Contact',
  // Legacy values (for backward compatibility)
  'Purchase',
  'Refinance',
  'Home Purchase',
  'Cash-Out Refinance',
])

/**
 * Property type validation schema
 */
export const propertyTypeSchema = z.enum([
  'Primary Residence',
  'Secondary Home',
  'Investment Property',
  'Owner Occupied',
  'Rental',
])

/**
 * Complete lead intake validation schema
 */
export const leadIntakeSchema = z.object({
  // Required fields
  email: emailSchema,

  // Personal information
  firstName: nameSchema.optional(),
  lastName: nameSchema.optional(),
  name: z.string().optional(), // Legacy support
  phone: phoneSchema.optional(),
  address: addressSchema.optional(),
  city: citySchema.optional(),
  zip: zipSchema.optional(),

  // Lead details
  leadType: leadTypeSchema.optional(),
  loanType: z.string().max(50).optional(),
  source: z.string().max(100).optional(),
  timeline: timelineSchema.optional(),
  urgency: z.string().max(20).optional(),

  // Financial information
  loanAmount: currencySchema.optional(),
  purchasePrice: currencySchema.optional(),
  homeValue: currencySchema.optional(),
  loanBalance: currencySchema.optional(),
  downPayment: currencySchema.optional(),
  creditScore: creditScoreSchema.optional(),
  income: currencySchema.optional(),
  currentRate: z.number().min(0).max(20).optional(),

  // Property details
  propertyType: propertyTypeSchema.optional(),
  propertyValue: currencySchema.optional(),

  // Additional information
  state: z.string().length(2).optional(), // Two-letter state code
  refinanceGoal: z.string().max(200).optional(),
  message: z.string().max(1000).transform(sanitizeString).optional(),

  // UTM (from body when apply page captures from URL; route also merges from request URL)
  utm_source: z.string().max(200).optional(),
  utm_medium: z.string().max(200).optional(),
  utm_campaign: z.string().max(200).optional(),
  utm_content: z.string().max(200).optional(),
  utm_term: z.string().max(200).optional(),
})

export type LeadIntakeData = z.infer<typeof leadIntakeSchema>
