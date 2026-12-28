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

async function handler(request: NextRequest, path?: string) {
  const payload = await getPayloadInstance()
  const response = await handleEndpoints({
    config,
    path: path ? `/admin/${path}` : `/admin${request.nextUrl.pathname.replace('/admin', '')}`,
    request,
  })
  return response
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  return handler(request, path.join('/'))
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  return handler(request, path.join('/'))
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  return handler(request, path.join('/'))
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  return handler(request, path.join('/'))
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  return handler(request, path.join('/'))
}

export async function OPTIONS(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  return handler(request, path.join('/'))
}