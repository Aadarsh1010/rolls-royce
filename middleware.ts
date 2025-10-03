import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  // Check if user is authenticated by looking for currentUser in cookies
  // Since we're using localStorage, we'll handle auth on client side
  // This middleware is here for future enhancement
  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*", "/mine/:path*", "/income/:path*", "/share/:path*"],
}
