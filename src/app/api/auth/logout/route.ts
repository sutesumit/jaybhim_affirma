import { AuthManager } from "@/lib/auth/auth-manager"
import { NextResponse, after } from "next/server"
import { telegramNotifier } from "@/lib/notifications/telegram-notifier"
import { extractRequestContext } from "@/lib/notifications/helpers"


export async function POST(request: Request){
    try {
        // Clear the cookie first: logout must not wait on token verification,
        // which can call Supabase Auth or fetch the JWKS.
        const response = NextResponse.json({ success: true })
        AuthManager.clearAuthCookie(response)

        // Identify the user for the notification after the response is sent.
        after(async () => {
            try {
                const user = await AuthManager.getAuthenticatedUser();
                const { ip, contact, userName } = extractRequestContext(request, user);
                await telegramNotifier.notifyLogout({ userName, contact, ip });
            } catch (err: unknown) {
                console.error("Logout notification error:", err);
            }
        });

        return response

    } catch (error) {
        console.error('[logout]-server error.', error)
        return NextResponse.json(
            { error: 'Error in logging out.' },
            { status: 500}
        )
    }
}