
import { NextResponse } from "next/server"
import { User } from "./auth-types"
import { cookies } from "next/headers"
import { verifyAccessToken } from "./token-verifier"

export class AuthManager {
    private static readonly COOKIE_NAME = 'auth-token'
    private static readonly COOKIE_MAX_AGE = 60 * 60 * 24 * 10

    static setAuthCookie(response: NextResponse, user: User, accessToken?: string): void{
        const userData = JSON.stringify({
            id: user.id,
            phone: user.phone ?? null,
            email: user.email ?? null,
            display_name: user.display_name ?? null,
            created_at: user.created_at,
            accessToken: accessToken || user.accessToken
        })

        response.cookies.set(this.COOKIE_NAME, userData, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: this.COOKIE_MAX_AGE,
            path: '/'
        })
    }


    static async getAuthenticatedUser(): Promise<User | null>{
        try {
            const cookieStore = cookies()
            const authCookie = (await cookieStore).get(this.COOKIE_NAME)
    
            if (!authCookie?.value){
                return null
            }
            const userData = JSON.parse(authCookie.value) as Partial<User>

            if (typeof userData.accessToken !== 'string' || !userData.accessToken) {
                return null
            }

            const claims = await verifyAccessToken(userData.accessToken)
            if (!claims) {
                return null
            }

            const phone = claims.phone || null
            const email = claims.email || null
            if (!phone && !email) {
                console.warn('AuthManager: Verified token carries neither phone nor email')
                return null
            }

            return {
                id: claims.sub,
                phone,
                email,
                display_name: userData.display_name ?? null,
                created_at: userData.created_at ?? '',
                accessToken: userData.accessToken,
            }
        } catch (error) {
            console.error('AuthManager: Error in parsing cookies', error)
            return null
        }
    }

    static async clearAuthCookie(response: NextResponse): Promise<void>{
        response.cookies.delete(this.COOKIE_NAME)
    }

    static async isAuthenticated():Promise<boolean>{
        const user = await this.getAuthenticatedUser()
        return user !== null
    }

}