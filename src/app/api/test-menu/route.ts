import { buildMenu } from '@/utils/menu-builder';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');
    
    if (!sessionId) {
        return Response.json({ error: 'sessionId required' }, { status: 400 });
    }

    const start = performance.now();
    const menu = await buildMenu(sessionId);
    const end = performance.now();
    
    return Response.json({
        executionTime: `${end - start}ms`,
        menuItemCount: menu.length,
        menu: menu
    });
}