import { getPayload } from 'payload'
import { handleEndpoints } from 'payload'
import config from '@/payload/payload.config'
import { NextRequest, NextResponse } from 'next/server'

let cachedPayload: Awaited<ReturnType<typeof getPayload>> | null = null

async function getPayloadInstance() {
  if (!cachedPayload) {
    cachedPayload = await getPayload({ config })
  }
  return cachedPayload
}

async function handler(request: NextRequest) {
  const payload = await getPayloadInstance()
  const response = await handleEndpoints({
    config,
    path: `/api${request.nextUrl.pathname.replace('/api', '')}`,
    request,
  })
  return response
}

export async function GET(request: NextRequest) {
  return handler(request)
}

export async function POST(request: NextRequest) {
  return handler(request)
}

export async function PUT(request: NextRequest) {
  return handler(request)
}

export async function PATCH(request: NextRequest) {
  return handler(request)
}

export async function DELETE(request: NextRequest) {
  return handler(request)
}

export async function OPTIONS(request: NextRequest) {
  return handler(request)
}